package com.chibchaweb.chibchaweb.access;

import com.chibchaweb.chibchaweb.access.dto.DetalleTicketResponse;
import com.chibchaweb.chibchaweb.model.*;
import com.chibchaweb.chibchaweb.model.actores.Usuario;
import com.chibchaweb.chibchaweb.model.enums.*;
import com.chibchaweb.chibchaweb.repository.*;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class GestionTicketsService {
    private final TicketRepository tickets;
    private final EntradaHistorialTicketRepository historial;
    public GestionTicketsService(TicketRepository tickets, EntradaHistorialTicketRepository historial) {
        this.tickets = tickets; this.historial = historial;
    }

    @Transactional(readOnly = true)
    public List<DetalleTicketResponse> listar(NivelSoporte nivel) {
        return tickets.findByNivelSoporteActualOrderByFechaCreacionAsc(nivel).stream().map(this::respuesta).toList();
    }
    @Transactional(readOnly = true)
    public DetalleTicketResponse consultar(UUID id) { return respuesta(obtener(id)); }
    @Transactional(readOnly = true)
    public DetalleTicketResponse consultarCliente(UUID id, String correoCliente) {
        Ticket ticket = obtener(id);
        if (!ticket.getCliente().getCorreo().equalsIgnoreCase(correoCliente))
            throw new EntityNotFoundException("No se encontró el ticket.");
        return respuesta(ticket);
    }
    @Transactional
    public DetalleTicketResponse asignarPrioridad(UUID id, PrioridadTicket prioridad, Usuario actor) {
        Ticket ticket = obtener(id); ticket.setPrioridad(prioridad); registrar(ticket, actor,
                "Prioridad actualizada a " + prioridad + ".", TipoEntradaTicket.DIAGNOSTICO);
        return respuesta(tickets.save(ticket));
    }
    @Transactional
    public DetalleTicketResponse cambiarEstado(UUID id, EstadoTicket estado, Usuario actor) {
        Ticket ticket = obtener(id); ticket.setEstado(estado); registrar(ticket, actor,
                "Estado actualizado a " + estado + ".", TipoEntradaTicket.DIAGNOSTICO);
        return respuesta(tickets.save(ticket));
    }
    @Transactional
    public DetalleTicketResponse cambiarNivel(UUID id, NivelSoporte nivel, Usuario actor) {
        Ticket ticket = obtener(id); ticket.setNivelSoporteActual(nivel); registrar(ticket, actor,
                "Ticket asignado al nivel " + nivel + ".", TipoEntradaTicket.DIAGNOSTICO);
        return respuesta(tickets.save(ticket));
    }
    @Transactional
    public DetalleTicketResponse comentar(UUID id, String contenido, Usuario actor) {
        Ticket ticket = obtener(id); registrar(ticket, actor, contenido, TipoEntradaTicket.COMENTARIO);
        return respuesta(ticket);
    }

    private void registrar(Ticket ticket, Usuario autor, String texto, TipoEntradaTicket tipo) {
        LocalDateTime ahora = LocalDateTime.now();
        ticket.setFechaActualizacion(ahora);
        historial.save(new EntradaHistorialTicket(autor, texto, ahora, tipo, ticket));
    }
    private Ticket obtener(UUID id) {
        return tickets.findById(id).orElseThrow(() -> new EntityNotFoundException("No se encontró el ticket."));
    }
    private DetalleTicketResponse respuesta(Ticket t) {
        List<DetalleTicketResponse.Entrada> entradas = historial
                .findByTicket_IdTicketOrderByFechaCreacionAsc(t.getIdTicket()).stream()
                .map(e -> new DetalleTicketResponse.Entrada(e.getIdEntradaTicket(), e.getAutor().getNombre()
                        + " " + e.getAutor().getApellidos(), e.getContenido(), e.getTipoEntradaTicket(), e.getFechaCreacion()))
                .toList();
        return new DetalleTicketResponse(t.getIdTicket(), t.getAsunto(), t.getCategoria(), t.getDescripcion(),
                t.getEstado(), t.getPrioridad(), t.getNivelSoporteActual(), t.getCliente().getCorreo(),
                t.getFechaCreacion(), t.getFechaActualizacion(), entradas);
    }
}
