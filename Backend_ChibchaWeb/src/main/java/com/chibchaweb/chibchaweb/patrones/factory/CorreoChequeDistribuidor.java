package com.chibchaweb.chibchaweb.patrones.factory;

import java.util.List;

public record CorreoChequeDistribuidor(
        String obtenerDestinatario,
        String obtenerAsunto,
        String obtenerCuerpo,
        List<ArchivoAdjunto> obtenerAdjuntos
) implements ProductCorreo {
    public CorreoChequeDistribuidor {
        obtenerAdjuntos = obtenerAdjuntos == null ? List.of() : List.copyOf(obtenerAdjuntos);
    }
}
