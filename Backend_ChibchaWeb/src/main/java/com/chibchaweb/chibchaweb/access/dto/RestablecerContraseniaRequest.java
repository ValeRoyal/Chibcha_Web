package com.chibchaweb.chibchaweb.access.dto;

import jakarta.validation.constraints.NotBlank;

public record RestablecerContraseniaRequest(
        @NotBlank String token,
        @NotBlank String nuevaContrasenia
) {
}
