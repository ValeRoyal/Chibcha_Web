package com.chibchaweb.chibchaweb.access.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CrearTicketRequest(
        @NotBlank @Size(max = 150) String asunto,
        @NotBlank @Size(max = 40) String categoria,
        @NotBlank @Size(min = 20, max = 1000) String descripcion
) {}
