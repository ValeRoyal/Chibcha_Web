package com.chibchaweb.chibchaweb.controller;

import com.chibchaweb.chibchaweb.config.ControlAccesoInterceptor;
import com.chibchaweb.chibchaweb.config.ModuloRequerido;
import com.chibchaweb.chibchaweb.dto.GenerarChequeResponse;
import com.chibchaweb.chibchaweb.dto.ResumenDistribuidorResponse;
import com.chibchaweb.chibchaweb.model.actores.Distribuidor;
import com.chibchaweb.chibchaweb.model.actores.Usuario;
import com.chibchaweb.chibchaweb.repository.UsuarioRepository;
import com.chibchaweb.chibchaweb.service.ConsultaDistribuidorService;
import com.chibchaweb.chibchaweb.service.GestionChequesDistribuidorService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.YearMonth;
import java.util.UUID;

@RestController
public class ConsultaDistribuidorController {
    private final ConsultaDistribuidorService service;
    private final GestionChequesDistribuidorService gestionCheques;
    private final UsuarioRepository usuarios;

    public ConsultaDistribuidorController(ConsultaDistribuidorService service,
                                          GestionChequesDistribuidorService gestionCheques,
                                          UsuarioRepository usuarios) {
        this.service = service;
        this.gestionCheques = gestionCheques;
        this.usuarios = usuarios;
    }

    @GetMapping("/api/distribuidor/resumen")
    @ModuloRequerido("DISTRIBUIDOR")
    public ResumenDistribuidorResponse resumen(HttpServletRequest request) {
        Distribuidor distribuidor = distribuidorActual(request);
        return service.consultar(distribuidor);
    }

    @GetMapping(value = "/api/distribuidor/cheques/{idCheque}/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    @ModuloRequerido("DISTRIBUIDOR")
    public ResponseEntity<byte[]> descargarPdfDistribuidor(@PathVariable UUID idCheque, HttpServletRequest request) {
        Distribuidor distribuidor = distribuidorActual(request);
        var doc = gestionCheques.obtenerPdf(idCheque, distribuidor.getIdUsuario());
        return respuestaArchivo(doc, MediaType.APPLICATION_PDF, true);
    }

    @GetMapping(value = "/api/distribuidor/cheques/{idCheque}/xml", produces = MediaType.APPLICATION_XML_VALUE)
    @ModuloRequerido("DISTRIBUIDOR")
    public ResponseEntity<byte[]> descargarXmlDistribuidor(@PathVariable UUID idCheque, HttpServletRequest request) {
        Distribuidor distribuidor = distribuidorActual(request);
        var doc = gestionCheques.obtenerXml(idCheque, distribuidor.getIdUsuario());
        return respuestaArchivo(doc, MediaType.APPLICATION_XML, false);
    }

    @GetMapping("/api/analista/distribuidores/{id}/cheques")
    @ModuloRequerido("ANALISTA_DE_DISTRIBUIDORES")
    public ResumenDistribuidorResponse consultarCheques(@PathVariable UUID id) {
        Distribuidor distribuidor = usuarios.findById(id).filter(Distribuidor.class::isInstance)
                .map(Distribuidor.class::cast).orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("No se encontró el distribuidor."));
        return service.consultar(distribuidor);
    }

    @PostMapping("/api/analista/distribuidores/{id}/cheques")
    @ResponseStatus(HttpStatus.CREATED)
    @ModuloRequerido("ANALISTA_DE_DISTRIBUIDORES")
    public GenerarChequeResponse generarCheque(@PathVariable UUID id,
                                               @RequestBody(required = false) GenerarChequeRequest body) {
        YearMonth periodo = body == null ? null : body.periodo();
        return gestionCheques.generarYEnviar(id, periodo);
    }

    @GetMapping(value = "/api/analista/distribuidores/cheques/{idCheque}/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    @ModuloRequerido("ANALISTA_DE_DISTRIBUIDORES")
    public ResponseEntity<byte[]> descargarPdfAnalista(@PathVariable UUID idCheque) {
        var doc = gestionCheques.obtenerPdf(idCheque, null);
        return respuestaArchivo(doc, MediaType.APPLICATION_PDF, true);
    }

    @GetMapping(value = "/api/analista/distribuidores/cheques/{idCheque}/xml", produces = MediaType.APPLICATION_XML_VALUE)
    @ModuloRequerido("ANALISTA_DE_DISTRIBUIDORES")
    public ResponseEntity<byte[]> descargarXmlAnalista(@PathVariable UUID idCheque) {
        var doc = gestionCheques.obtenerXml(idCheque, null);
        return respuestaArchivo(doc, MediaType.APPLICATION_XML, false);
    }

    private Distribuidor distribuidorActual(HttpServletRequest request) {
        Usuario usuario = (Usuario) request.getAttribute(ControlAccesoInterceptor.USUARIO_ACTUAL);
        if (!(usuario instanceof Distribuidor distribuidor)) {
            throw new IllegalStateException("La sesión no es de un distribuidor.");
        }
        return distribuidor;
    }

    private ResponseEntity<byte[]> respuestaArchivo(GestionChequesDistribuidorService.DocumentoDescargable doc,
                                                  MediaType mediaType, boolean inline) {
        ContentDisposition disposition = (inline ? ContentDisposition.inline() : ContentDisposition.attachment())
                .filename(doc.nombreArchivo(), StandardCharsets.UTF_8)
                .build();
        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .body(doc.contenido());
    }

    public record GenerarChequeRequest(YearMonth periodo) {}
}
