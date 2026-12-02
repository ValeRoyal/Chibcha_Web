package com.chibchaweb.chibchaweb.access.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record SolicitudRecuperacionRequest(@NotBlank @Email String correo) {
}
