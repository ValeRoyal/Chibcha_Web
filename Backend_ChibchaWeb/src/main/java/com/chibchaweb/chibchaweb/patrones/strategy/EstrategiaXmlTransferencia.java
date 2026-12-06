package com.chibchaweb.chibchaweb.patrones.strategy;

import com.chibchaweb.chibchaweb.model.SolicitudDominio;
import org.springframework.stereotype.Component;

@Component
public class EstrategiaXmlTransferencia implements EstrategiaExportacionXmlSolicitud {
    @Override public String exportar(SolicitudDominio s) {
        return "<solicitudTransferencia><dominio>" + EstrategiaXmlRegistro.escapar(s.getDominioSolicitado().getNombre())
                + "</dominio><correoContacto>" + EstrategiaXmlRegistro.escapar(s.getClienteSolicitante().getCorreo())
                + "</correoContacto></solicitudTransferencia>";
    }
}
