package com.chibchaweb.chibchaweb.access.dto;

import com.chibchaweb.chibchaweb.model.enums.EstadoUsuario;

import java.time.LocalDateTime;
import java.util.UUID;

public record UsuarioAdminResponse(
        UUID id,
        String nombre,
        String apellidos,
        String identificacion,
        String correo,
        Integer pais,
        String ciudad,
        String direccionResidencia,
        String telefono,
        String rol,
        EstadoUsuario estado,
        LocalDateTime fechaRegistro
) {
}
