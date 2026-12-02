package com.chibchaweb.chibchaweb.access.dto;


import java.util.UUID;
import java.util.List;

public record UsuarioSesionResponse(UUID id, String nombre, String apellidos,
                                    String correo, String rol, List<String> modulos) {
}
