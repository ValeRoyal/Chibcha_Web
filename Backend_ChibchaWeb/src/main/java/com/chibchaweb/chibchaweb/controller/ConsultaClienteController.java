package com.chibchaweb.chibchaweb.controller;

import com.chibchaweb.chibchaweb.service.ConsultaClienteService;
import com.chibchaweb.chibchaweb.dto.DetalleTicketResponse;
import com.chibchaweb.chibchaweb.service.GestionTicketsService;
import com.chibchaweb.chibchaweb.config.ModuloRequerido;
import com.chibchaweb.chibchaweb.dto.ResumenClienteResponse;

import com.chibchaweb.chibchaweb.model.actores.Usuario;
import jakarta.servlet.http.HttpServletRequest;
import java.util.UUID;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cliente")
@ModuloRequerido("CLIENTE")
public class ConsultaClienteController {
    private final ConsultaClienteService service;
    private final GestionTicketsService tickets;

    public ConsultaClienteController(ConsultaClienteService service, GestionTicketsService tickets) {
        this.service = service;
        this.tickets = tickets;
    }

    @GetMapping("/resumen")
    public ResumenClienteResponse consultar(HttpServletRequest request) {
        Usuario usuario = (Usuario) request.getAttribute(com.chibchaweb.chibchaweb.config.ControlAccesoInterceptor.USUARIO_ACTUAL);
        return service.consultar(usuario.getCorreo());
    }

    @GetMapping("/tickets/{id}")
    public DetalleTicketResponse detalleTicket(@PathVariable UUID id, HttpServletRequest request) {
        Usuario usuario = (Usuario) request.getAttribute(com.chibchaweb.chibchaweb.config.ControlAccesoInterceptor.USUARIO_ACTUAL);
        return tickets.consultarCliente(id, usuario.getCorreo());
    }
}
