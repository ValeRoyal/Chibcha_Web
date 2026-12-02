package com.chibchaweb.chibchaweb.access.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegistroTarjetaRequest(
        @NotBlank @Size(max = 23) String numero,
        @NotBlank @Size(max = 120) String titular,
        @NotBlank @Pattern(regexp = "(0[1-9]|1[0-2])/[0-9]{2}") String vencimiento,
        @NotBlank @Pattern(regexp = "[0-9]{3}") String codigoSeguridad
) {}
