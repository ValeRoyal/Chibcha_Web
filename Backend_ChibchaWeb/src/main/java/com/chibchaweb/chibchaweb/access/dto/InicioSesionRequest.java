package com.chibchaweb.chibchaweb.access.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record InicioSesionRequest(
        @NotBlank @Email String correo,
        @NotBlank String contrasenia
) {
}
