package com.chibchaweb.chibchaweb.mail;

public record CorreoRecuperacionContrasenia(String obtenerDestinatario,
                                             String obtenerAsunto,
                                             String obtenerCuerpo) implements ProductCorreo {
}
