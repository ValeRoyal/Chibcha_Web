package com.chibchaweb.chibchaweb.access;

import com.chibchaweb.chibchaweb.access.dto.ResumenDistribuidorResponse;
import com.chibchaweb.chibchaweb.config.ControlAccesoInterceptor;
import com.chibchaweb.chibchaweb.model.actores.*;
import com.chibchaweb.chibchaweb.repository.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
public class ConsultaDistribuidorController {
    private final ConsultaDistribuidorService service;
    private final UsuarioRepository usuarios;
    public ConsultaDistribuidorController(ConsultaDistribuidorService service, UsuarioRepository usuarios) {
        this.service = service; this.usuarios = usuarios;
    }

    @GetMapping("/api/distribuidor/resumen")
    @ModuloRequerido("DISTRIBUIDOR")
    public ResumenDistribuidorResponse resumen(HttpServletRequest request) {
        Usuario usuario = (Usuario) request.getAttribute(ControlAccesoInterceptor.USUARIO_ACTUAL);
        if (!(usuario instanceof Distribuidor distribuidor)) throw new IllegalStateException("La sesión no es de un distribuidor.");
        return service.consultar(distribuidor);
    }

    @GetMapping("/api/analista/distribuidores/{id}/cheques")
    @ModuloRequerido("ANALISTA_DE_DISTRIBUIDORES")
    public ResumenDistribuidorResponse consultarCheques(@PathVariable UUID id) {
        Distribuidor distribuidor = usuarios.findById(id).filter(Distribuidor.class::isInstance)
                .map(Distribuidor.class::cast).orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("No se encontró el distribuidor."));
        return service.consultar(distribuidor);
    }
}
