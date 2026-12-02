package com.chibchaweb.chibchaweb.access.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record DistribuidorResumenResponse(UUID id, String nombre, String apellidos,
                                          String identificacion, String correo,
                                          int cantidadDominiosAdministrados,
                                          String categoria, BigDecimal porcentajeComision) {
}
