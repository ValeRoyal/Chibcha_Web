package com.chibchaweb.chibchaweb.dto;

import com.chibchaweb.chibchaweb.model.enums.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CrearSolicitudDominioRequest(
        @NotBlank @Size(max = 253) @Pattern(regexp = "(?i)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+") String nombreDominio,
        @NotNull TipoSolicitudDominio tipo,
        @NotNull TipoPlanHosting planHosting,
        @NotNull PlataformaServidor plataforma,
        @NotNull PeriodicidadPago periodicidad,
        @NotNull UUID idTarjeta
) {}
