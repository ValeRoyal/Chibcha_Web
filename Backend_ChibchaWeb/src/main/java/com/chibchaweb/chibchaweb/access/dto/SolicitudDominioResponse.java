package com.chibchaweb.chibchaweb.access.dto;

import com.chibchaweb.chibchaweb.model.enums.*;
import java.time.LocalDateTime;
import java.util.UUID;

public record SolicitudDominioResponse(UUID id, String dominio, String nombreCliente,
                                      String correoCliente, TipoSolicitudDominio tipo,
                                      EstadoSolicitudDominio estado, LocalDateTime fechaCreacion,
                                      TipoPlanHosting plan, PlataformaServidor plataforma,
                                      PeriodicidadPago periodicidad) {}
