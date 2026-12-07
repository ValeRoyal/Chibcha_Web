package com.chibchaweb.chibchaweb.patrones.factory;

import java.util.List;

public record CorreoSolicitudDominio(
        String obtenerDestinatario,
        String obtenerAsunto,
        String obtenerCuerpo,
        List<ArchivoAdjunto> obtenerAdjuntos
) implements ProductCorreo {
    public CorreoSolicitudDominio {
        obtenerAdjuntos = obtenerAdjuntos == null ? List.of() : List.copyOf(obtenerAdjuntos);
    }
}
