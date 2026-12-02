package com.chibchaweb.chibchaweb.access;

import com.chibchaweb.chibchaweb.access.dto.*;
import com.chibchaweb.chibchaweb.model.actores.Cliente;
import com.chibchaweb.chibchaweb.model.actores.Usuario;
import com.chibchaweb.chibchaweb.config.ControlAccesoInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cliente")
@ModuloRequerido("CLIENTE")
public class OperacionesClienteController {
    private final OperacionesClienteService service;
    public OperacionesClienteController(OperacionesClienteService service) { this.service = service; }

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
}
