package com.chibchaweb.chibchaweb.access;

import com.chibchaweb.chibchaweb.model.SolicitudDominio;

public interface EstrategiaExportacionXmlSolicitud {
    String exportar(SolicitudDominio solicitud);
}
