package com.chibchaweb.chibchaweb.patrones.factory;

import java.util.List;

public interface ProductCorreo {
    String obtenerDestinatario();
    String obtenerAsunto();
    String obtenerCuerpo();

    default List<ArchivoAdjunto> obtenerAdjuntos() {
        return List.of();
    }
}
