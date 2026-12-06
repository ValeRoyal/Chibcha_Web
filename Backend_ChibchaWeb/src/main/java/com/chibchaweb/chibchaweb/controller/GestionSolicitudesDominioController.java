package com.chibchaweb.chibchaweb.controller;

import com.chibchaweb.chibchaweb.service.GestionSolicitudesDominioService;
import com.chibchaweb.chibchaweb.config.ModuloRequerido;
import com.chibchaweb.chibchaweb.dto.SolicitudDominioResponse;

import com.chibchaweb.chibchaweb.model.enums.EstadoSolicitudDominio;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/analista/dominios/solicitudes")
@ModuloRequerido("ANALISTA_DE_DOMINIOS")
public class GestionSolicitudesDominioController {
    private final GestionSolicitudesDominioService service;
    public GestionSolicitudesDominioController(GestionSolicitudesDominioService service) { this.service = service; }

    @GetMapping public List<SolicitudDominioResponse> listar() { return service.listar(); }
    @GetMapping("/{id}") public SolicitudDominioResponse consultar(@PathVariable UUID id) { return service.consultar(id); }
    @PatchMapping("/{id}/decision")
    public SolicitudDominioResponse decidir(@PathVariable UUID id, @Valid @RequestBody DecisionRequest request) {
        return service.decidir(id, request.estado());
    }
    @GetMapping(value = "/{id}/xml", produces = MediaType.APPLICATION_XML_VALUE)
    public String exportarXml(@PathVariable UUID id) { return service.exportarXml(id); }

    public record DecisionRequest(@NotNull EstadoSolicitudDominio estado) {}
}
