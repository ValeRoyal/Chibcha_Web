package com.chibchaweb.chibchaweb.controller;

import com.chibchaweb.chibchaweb.dto.CrearSolicitudDominioRequest;
import com.chibchaweb.chibchaweb.dto.CrearTicketRequest;
import com.chibchaweb.chibchaweb.config.ModuloRequerido;
import com.chibchaweb.chibchaweb.service.OperacionesClienteService;
import com.chibchaweb.chibchaweb.dto.RegistroTarjetaRequest;
import com.chibchaweb.chibchaweb.dto.ResumenClienteResponse;

import com.chibchaweb.chibchaweb.model.actores.Cliente;
import com.chibchaweb.chibchaweb.model.actores.Usuario;
import com.chibchaweb.chibchaweb.config.ControlAccesoInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@Validated
@RequestMapping("/api/cliente")
@ModuloRequerido("CLIENTE")
public class OperacionesClienteController {
    private final OperacionesClienteService service;
    public OperacionesClienteController(OperacionesClienteService service) { this.service = service; }

    @GetMapping("/dominios/disponibilidad")
    public DisponibilidadDominioResponse disponibilidad(
            @RequestParam @Pattern(regexp = "(?i)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+") String nombre) {
        return new DisponibilidadDominioResponse(service.dominioDisponible(nombre));
    }

    @PostMapping("/tarjetas")
    @ResponseStatus(HttpStatus.CREATED)
    public ResumenClienteResponse.TarjetaRegistrada registrarTarjeta(
            @Valid @RequestBody RegistroTarjetaRequest request, HttpServletRequest httpRequest) {
        return service.registrarTarjeta(cliente(httpRequest), request);
    }

    @PostMapping("/solicitudes")
    @ResponseStatus(HttpStatus.CREATED)
    public ResumenClienteResponse.SolicitudCliente crearSolicitud(
            @Valid @RequestBody CrearSolicitudDominioRequest request, HttpServletRequest httpRequest) {
        return service.crearSolicitud(cliente(httpRequest), request);
    }

    @PostMapping("/tickets")
    @ResponseStatus(HttpStatus.CREATED)
    public ResumenClienteResponse.TicketCliente crearTicket(
            @Valid @RequestBody CrearTicketRequest request, HttpServletRequest httpRequest) {
        return service.crearTicket(cliente(httpRequest), request);
    }

    private Cliente cliente(HttpServletRequest request) {
        Usuario usuario = (Usuario) request.getAttribute(ControlAccesoInterceptor.USUARIO_ACTUAL);
        if (!(usuario instanceof Cliente cliente)) throw new IllegalStateException("La sesión no corresponde a un cliente.");
        return cliente;
    }

    public record DisponibilidadDominioResponse(boolean disponible) {}
}
