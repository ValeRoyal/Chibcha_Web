package com.chibchaweb.chibchaweb.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record InicioSesionRequest(
        @NotBlank @Email String correo,
        @NotBlank String contrasenia
) {
}
