package com.chibchaweb.chibchaweb.patrones.strategy;

import com.chibchaweb.chibchaweb.model.SolicitudDominio;
import org.springframework.stereotype.Component;

@Component
public class EstrategiaXmlRegistro implements EstrategiaExportacionXmlSolicitud {
    @Override public String exportar(SolicitudDominio s) {
        return "<solicitudDominio tipo=\"REGISTRO\"><dominio>" + escapar(s.getDominioSolicitado().getNombre())
                + "</dominio><correoContacto>" + escapar(s.getClienteSolicitante().getCorreo())
                + "</correoContacto></solicitudDominio>";
    }
    static String escapar(String texto) {
        return texto.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&apos;");
    }
}
