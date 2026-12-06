package com.chibchaweb.chibchaweb.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record SolicitudRecuperacionRequest(@NotBlank @Email String correo) {
}
