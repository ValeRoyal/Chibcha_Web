package com.chibchaweb.chibchaweb.access.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record CrearUsuarioAdminRequest(
        @NotBlank @Size(max = 100) String nombre,
        @NotBlank @Size(max = 150) String apellidos,
        @NotBlank @Size(max = 30) String identificacion,
        @NotBlank @Email @Size(max = 150) String correo,
        @NotBlank String contrasenia,
        @NotNull @Positive Integer pais,
        @NotBlank @Size(max = 100) String ciudad,
        @Size(max = 200) String direccionResidencia,
        @NotBlank @Size(max = 20) String telefono,
        @NotBlank String rol
) {
}
