package com.chibchaweb.chibchaweb.access.dto;

import com.chibchaweb.chibchaweb.model.enums.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record DetalleTicketResponse(UUID id, String asunto, String categoria, String descripcion,
                                   EstadoTicket estado, PrioridadTicket prioridad, NivelSoporte nivel,
                                   String correoCliente, LocalDateTime fechaCreacion,
                                   LocalDateTime fechaActualizacion, List<Entrada> historial) {
    public record Entrada(UUID id, String autor, String contenido, TipoEntradaTicket tipo,
                          LocalDateTime fecha) {}
}
