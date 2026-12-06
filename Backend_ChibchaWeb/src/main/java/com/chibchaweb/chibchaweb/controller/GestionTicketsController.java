package com.chibchaweb.chibchaweb.controller;

import com.chibchaweb.chibchaweb.dto.DetalleTicketResponse;
import com.chibchaweb.chibchaweb.service.GestionTicketsService;
import com.chibchaweb.chibchaweb.config.ModuloRequerido;

import com.chibchaweb.chibchaweb.config.ControlAccesoInterceptor;
import com.chibchaweb.chibchaweb.model.actores.Usuario;
import com.chibchaweb.chibchaweb.model.enums.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
public class GestionTicketsController {
    private final GestionTicketsService service;
    public GestionTicketsController(GestionTicketsService service) { this.service = service; }

    @GetMapping("/api/soporte/tickets")
    @ModuloRequerido("SOPORTE_TECNICO")
    public List<DetalleTicketResponse> listarSoporte() { return service.listar(NivelSoporte.SOPORTE_TECNICO); }

    @GetMapping("/api/admin/tickets")
    @ModuloRequerido("ADMINISTRADOR_DE_USUARIOS")
    public List<DetalleTicketResponse> listarAdministrador() { return service.listar(NivelSoporte.ADMINISTRADOR_DE_USUARIOS); }

    @GetMapping("/api/soporte/tickets/{id}")
    @ModuloRequerido("SOPORTE_TECNICO")
    public DetalleTicketResponse consultarSoporte(@PathVariable UUID id) { return service.consultar(id); }

    @GetMapping("/api/admin/tickets/{id}")
    @ModuloRequerido("ADMINISTRADOR_DE_USUARIOS")
    public DetalleTicketResponse consultarAdmin(@PathVariable UUID id) { return service.consultar(id); }

    @PatchMapping("/api/soporte/tickets/{id}/prioridad")
    @ModuloRequerido("SOPORTE_TECNICO")
    public DetalleTicketResponse prioridad(@PathVariable UUID id, @Valid @RequestBody PrioridadRequest body,
                                           HttpServletRequest request) {
        return service.asignarPrioridad(id, body.prioridad(), usuario(request));
    }

    @PatchMapping("/api/soporte/tickets/{id}/estado")
    @ModuloRequerido("SOPORTE_TECNICO")
    public DetalleTicketResponse estado(@PathVariable UUID id, @Valid @RequestBody EstadoRequest body,
                                        HttpServletRequest request) {
        return service.cambiarEstado(id, body.estado(), usuario(request));
    }

    @PatchMapping("/api/soporte/tickets/{id}/nivel")
    @ModuloRequerido("SOPORTE_TECNICO")
    public DetalleTicketResponse nivel(@PathVariable UUID id, @Valid @RequestBody NivelRequest body,
                                       HttpServletRequest request) {
        return service.cambiarNivel(id, body.nivel(), usuario(request));
    }

    @PostMapping("/api/soporte/tickets/{id}/comentarios")
    @ModuloRequerido("SOPORTE_TECNICO")
    public DetalleTicketResponse comentario(@PathVariable UUID id, @Valid @RequestBody ComentarioRequest body,
                                            HttpServletRequest request) {
        return service.comentar(id, body.contenido(), usuario(request));
    }

    private Usuario usuario(HttpServletRequest request) {
        return (Usuario) request.getAttribute(ControlAccesoInterceptor.USUARIO_ACTUAL);
    }
    public record PrioridadRequest(@NotNull PrioridadTicket prioridad) {}
    public record EstadoRequest(@NotNull EstadoTicket estado) {}
    public record NivelRequest(@NotNull NivelSoporte nivel) {}
    public record ComentarioRequest(@NotBlank @Size(max = 1000) String contenido) {}
}
