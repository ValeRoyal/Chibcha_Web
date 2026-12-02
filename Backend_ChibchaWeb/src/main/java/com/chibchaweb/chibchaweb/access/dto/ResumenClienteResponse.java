package com.chibchaweb.chibchaweb.access.dto;

import com.chibchaweb.chibchaweb.model.enums.EstadoPago;
import com.chibchaweb.chibchaweb.model.enums.EstadoTicket;
import com.chibchaweb.chibchaweb.model.enums.PeriodicidadPago;
import com.chibchaweb.chibchaweb.model.enums.PlataformaServidor;
import com.chibchaweb.chibchaweb.model.enums.PrioridadTicket;
import com.chibchaweb.chibchaweb.model.enums.TipoPlanHosting;
import com.chibchaweb.chibchaweb.model.enums.EstadoSolicitudDominio;
import com.chibchaweb.chibchaweb.model.enums.TipoSolicitudDominio;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record ResumenClienteResponse(
        Perfil perfil,
        List<ServicioDominio> dominios,
        List<TarjetaRegistrada> tarjetas,
        List<ReciboCliente> recibos,
        List<TicketCliente> tickets,
        List<SolicitudCliente> solicitudes
) {
    public record Perfil(UUID id, String nombre, String apellidos, String identificacion,
                         String correo, Integer pais, String ciudad, String direccionResidencia,
                         String telefono) {
    }

    public record ServicioDominio(UUID id, String nombre, LocalDate fechaRegistro,
                                  TipoPlanHosting plan, PlataformaServidor plataforma,
                                  PeriodicidadPago periodicidad, LocalDate proximaFechaPago) {
    }

    public record TarjetaRegistrada(UUID id, String franquicia, String numeroEnmascarado,
                                    String fechaVencimiento, String titular) {
    }

    public record ReciboCliente(UUID id, String dominio, String concepto, BigDecimal valor,
                                EstadoPago estado, LocalDateTime fechaEmision,
                                PeriodicidadPago periodicidad) {
    }

    public record TicketCliente(UUID id, String asunto, EstadoTicket estado,
                                PrioridadTicket prioridad, LocalDateTime fechaCreacion,
                                LocalDateTime fechaActualizacion) {
    }

    public record SolicitudCliente(UUID id, String dominio, TipoSolicitudDominio tipo,
                                   EstadoSolicitudDominio estado, LocalDateTime fechaCreacion) {}
}
