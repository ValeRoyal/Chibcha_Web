package com.chibchaweb.chibchaweb.access.dto;

import com.chibchaweb.chibchaweb.model.enums.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CrearSolicitudDominioRequest(
        @NotBlank @Size(max = 253) @Pattern(regexp = "(?i)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+") String nombreDominio,
        @NotNull TipoSolicitudDominio tipo,
        @NotNull TipoPlanHosting planHosting,
        @NotNull PlataformaServidor plataforma,
        @NotNull PeriodicidadPago periodicidad
) {}
