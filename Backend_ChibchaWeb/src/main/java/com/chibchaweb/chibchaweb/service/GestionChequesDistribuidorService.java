package com.chibchaweb.chibchaweb.service;

import com.chibchaweb.chibchaweb.dto.GenerarChequeResponse;
import com.chibchaweb.chibchaweb.dto.ResumenDistribuidorResponse;
import com.chibchaweb.chibchaweb.exception.ConflictoRegistroException;
import com.chibchaweb.chibchaweb.model.ChequePago;
import com.chibchaweb.chibchaweb.model.actores.Distribuidor;
import com.chibchaweb.chibchaweb.model.enums.CategoriaDistribuidor;
import com.chibchaweb.chibchaweb.model.enums.EstadoEnvioCheque;
import com.chibchaweb.chibchaweb.model.enums.FormatoArchivo;
import com.chibchaweb.chibchaweb.patrones.factory.ArchivoAdjunto;
import com.chibchaweb.chibchaweb.patrones.factory.CreatorCorreoChequeDistribuidor;
import com.chibchaweb.chibchaweb.repository.ChequePagoRepository;
import com.chibchaweb.chibchaweb.repository.DistribuidorRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.UUID;

@Service
public class GestionChequesDistribuidorService {
    private static final BigDecimal TARIFA_BASE_DOMINIO = new BigDecimal("16800.00");

    private final DistribuidorRepository distribuidorRepository;
    private final ChequePagoRepository chequeRepository;
    private final GeneradorDocumentosChequeService generadorDocumentos;
    private final CreatorCorreoChequeDistribuidor creatorCorreoCheque;

    public GestionChequesDistribuidorService(DistribuidorRepository distribuidorRepository,
                                             ChequePagoRepository chequeRepository,
                                             GeneradorDocumentosChequeService generadorDocumentos,
                                             CreatorCorreoChequeDistribuidor creatorCorreoCheque) {
        this.distribuidorRepository = distribuidorRepository;
        this.chequeRepository = chequeRepository;
        this.generadorDocumentos = generadorDocumentos;
        this.creatorCorreoCheque = creatorCorreoCheque;
    }

    @Transactional(readOnly = true)
    public ResumenDistribuidorResponse.LiquidacionActual calcularLiquidacion(Distribuidor distribuidor, YearMonth periodo) {
        YearMonth periodoObjetivo = periodo == null ? YearMonth.now() : periodo;
        int dominios = distribuidor.getCantidadDominiosAdministrados() == null
                ? 0 : distribuidor.getCantidadDominiosAdministrados();
        CategoriaDistribuidor categoria = dominios <= 100
                ? CategoriaDistribuidor.BASICO
                : CategoriaDistribuidor.PREMIUM;
        BigDecimal porcentaje = categoria.obtenerPorcentajeComision();
        BigDecimal montoBase = TARIFA_BASE_DOMINIO.multiply(BigDecimal.valueOf(dominios))
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal valorComision = montoBase.multiply(porcentaje).setScale(2, RoundingMode.HALF_UP);
        boolean yaGenerado = chequeRepository.existsByDistribuidor_IdUsuarioAndPeriodoPago(
                distribuidor.getIdUsuario(), periodoObjetivo);
        return new ResumenDistribuidorResponse.LiquidacionActual(
                periodoObjetivo, dominios, montoBase, porcentaje, valorComision, categoria.name(), yaGenerado
        );
    }

    @Transactional
    public GenerarChequeResponse generarYEnviar(UUID idDistribuidor, YearMonth periodoSolicitado) {
        Distribuidor distribuidor = distribuidorRepository.findById(idDistribuidor)
                .orElseThrow(() -> new EntityNotFoundException("No se encontró el distribuidor."));
        YearMonth periodo = periodoSolicitado == null ? YearMonth.now() : periodoSolicitado;
        var liquidacion = calcularLiquidacion(distribuidor, periodo);

        if (liquidacion.dominiosActivos() <= 0 || liquidacion.valorComision().signum() <= 0) {
            throw new IllegalArgumentException("El distribuidor no tiene dominios administrados para liquidar un cheque.");
        }
        if (liquidacion.chequeYaGenerado()) {
            throw new ConflictoRegistroException("Ya existe un cheque generado para el periodo " + periodo + ".");
        }

        ChequePago cheque = chequeRepository.save(new ChequePago(
                "PENDIENTE.pdf",
                EstadoEnvioCheque.PENDIENTE,
                LocalDateTime.now(),
                periodo,
                liquidacion.valorComision(),
                distribuidor
        ));
        String codigo = generadorDocumentos.codigoCheque(cheque);
        String nombrePdf = "cheque-" + codigo + ".pdf";
        String nombreXml = "cheque-" + codigo + ".xml";
        cheque.setDocumentoGenerado(nombrePdf);

        byte[] pdfBytes = generadorDocumentos.generarPdf(cheque, distribuidor, liquidacion);
        byte[] xmlBytes = generadorDocumentos.generarXml(cheque, distribuidor, liquidacion);

        ArchivoAdjunto adjuntoPdf = new ArchivoAdjunto(nombrePdf, FormatoArchivo.PDF, pdfBytes, "application/pdf");
        ArchivoAdjunto adjuntoXml = new ArchivoAdjunto(nombreXml, FormatoArchivo.XML, xmlBytes, "application/xml");

        boolean enviado = creatorCorreoCheque.enviar(new CreatorCorreoChequeDistribuidor.DatosChequeCorreo(
                distribuidor.getCorreo(),
                distribuidor.getNombre() + " " + distribuidor.getApellidos(),
                codigo,
                periodo,
                liquidacion.categoria(),
                liquidacion.dominiosActivos(),
                liquidacion.porcentajeComision(),
                cheque.getValor(),
                adjuntoPdf,
                adjuntoXml
        ));

        cheque.setEstadoEnvio(enviado ? EstadoEnvioCheque.ENVIADO : EstadoEnvioCheque.FALLIDO);
        cheque = chequeRepository.save(cheque);

        String detalleEnvio = enviado
                ? "El cheque fue generado y enviado por correo con los adjuntos PDF y XML a " + distribuidor.getCorreo() + "."
                : "El cheque fue generado en PDF y XML, pero no pudo enviarse por correo (revisa el servidor SMTP configurado).";

        return new GenerarChequeResponse(
                new ResumenDistribuidorResponse.Cheque(
                        cheque.getIdCheque(),
                        cheque.getDocumentoGenerado(),
                        cheque.getEstadoEnvio(),
                        cheque.getFechaGeneracion(),
                        cheque.getPeriodoPago(),
                        cheque.getValor()
                ),
                enviado,
                distribuidor.getCorreo(),
                detalleEnvio,
                nombreXml
        );
    }

    @Transactional(readOnly = true)
    public DocumentoDescargable obtenerPdf(UUID idCheque, UUID idDistribuidorRequerido) {
        ChequePago cheque = obtenerChequeAutorizado(idCheque, idDistribuidorRequerido);
        var liquidacion = liquidacionParaCheque(cheque);
        byte[] pdf = generadorDocumentos.generarPdf(cheque, cheque.getDistribuidor(), liquidacion);
        String nombre = cheque.getDocumentoGenerado() == null || cheque.getDocumentoGenerado().isBlank()
                ? "cheque-" + generadorDocumentos.codigoCheque(cheque) + ".pdf"
                : cheque.getDocumentoGenerado();
        return new DocumentoDescargable(nombre, pdf);
    }

    @Transactional(readOnly = true)
    public DocumentoDescargable obtenerXml(UUID idCheque, UUID idDistribuidorRequerido) {
        ChequePago cheque = obtenerChequeAutorizado(idCheque, idDistribuidorRequerido);
        var liquidacion = liquidacionParaCheque(cheque);
        byte[] xml = generadorDocumentos.generarXml(cheque, cheque.getDistribuidor(), liquidacion);
        String nombre = "cheque-" + generadorDocumentos.codigoCheque(cheque) + ".xml";
        return new DocumentoDescargable(nombre, xml);
    }

    private ChequePago obtenerChequeAutorizado(UUID idCheque, UUID idDistribuidorRequerido) {
        ChequePago cheque = chequeRepository.findById(idCheque)
                .orElseThrow(() -> new EntityNotFoundException("No se encontró el cheque solicitado."));
        if (idDistribuidorRequerido != null
                && !cheque.getDistribuidor().getIdUsuario().equals(idDistribuidorRequerido)) {
            throw new IllegalArgumentException("No tienes permiso para acceder a este cheque.");
        }
        return cheque;
    }

    private ResumenDistribuidorResponse.LiquidacionActual liquidacionParaCheque(ChequePago cheque) {
        Distribuidor d = cheque.getDistribuidor();
        var baseLiquidacion = calcularLiquidacion(d, cheque.getPeriodoPago());
        BigDecimal baseRecalculada = cheque.getValor() != null && baseLiquidacion.porcentajeComision().signum() > 0
                ? cheque.getValor().divide(baseLiquidacion.porcentajeComision(), 2, RoundingMode.HALF_UP)
                : baseLiquidacion.montoBase();
        return new ResumenDistribuidorResponse.LiquidacionActual(
                cheque.getPeriodoPago(),
                baseLiquidacion.dominiosActivos(),
                baseRecalculada,
                baseLiquidacion.porcentajeComision(),
                cheque.getValor(),
                baseLiquidacion.categoria(),
                true
        );
    }

    public record DocumentoDescargable(String nombreArchivo, byte[] contenido) {}
}
