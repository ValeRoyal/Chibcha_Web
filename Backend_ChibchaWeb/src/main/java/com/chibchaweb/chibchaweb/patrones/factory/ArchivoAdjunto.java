package com.chibchaweb.chibchaweb.patrones.factory;

import com.chibchaweb.chibchaweb.model.enums.FormatoArchivo;

import java.util.Objects;

public record ArchivoAdjunto(
        String nombreArchivo,
        FormatoArchivo formato,
        byte[] contenido,
        String contentType
) {
    public ArchivoAdjunto {
        if (nombreArchivo == null || nombreArchivo.isBlank()) {
            throw new IllegalArgumentException("El nombre del archivo adjunto es obligatorio.");
        }
        Objects.requireNonNull(formato, "El formato del archivo adjunto es obligatorio.");
        Objects.requireNonNull(contenido, "El contenido del archivo adjunto es obligatorio.");
        if (contentType == null || contentType.isBlank()) {
            contentType = formato == FormatoArchivo.PDF ? "application/pdf" : "application/xml";
        }
    }
}
