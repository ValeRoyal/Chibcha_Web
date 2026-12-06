package com.chibchaweb.chibchaweb.patrones.factory;

public record CorreoRecuperacionContrasenia(String obtenerDestinatario,
                                             String obtenerAsunto,
                                             String obtenerCuerpo) implements ProductCorreo {
}
