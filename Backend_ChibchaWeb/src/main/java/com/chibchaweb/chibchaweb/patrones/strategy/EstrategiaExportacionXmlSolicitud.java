package com.chibchaweb.chibchaweb.patrones.strategy;

import com.chibchaweb.chibchaweb.model.SolicitudDominio;

public interface EstrategiaExportacionXmlSolicitud {
    String exportar(SolicitudDominio solicitud);
}
