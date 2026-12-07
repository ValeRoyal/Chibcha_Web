package com.chibchaweb.chibchaweb.patrones.strategy;

import com.chibchaweb.chibchaweb.model.Dominio;
import com.chibchaweb.chibchaweb.model.SolicitudDominio;
import org.springframework.stereotype.Component;

@Component
public class EstrategiaXmlTransferencia implements EstrategiaExportacionXmlSolicitud {

    @Override
    public String exportar(SolicitudDominio s) {
        Dominio dominio = s.getDominioSolicitado();
        StringBuilder xml = new StringBuilder();
        xml.append("<solicitudTransferencia id=\"").append(EstrategiaXmlRegistro.escapar(s.getIdSolicitudDominio()))
                .append("\" tipo=\"TRANSFERENCIA\">\n");
        xml.append("  <tipoOperacion>TRANSFERENCIA_DOMINIO</tipoOperacion>\n");
        xml.append("  <estado>").append(EstrategiaXmlRegistro.escapar(s.getEstado())).append("</estado>\n");
        xml.append("  <fechaCreacion>").append(EstrategiaXmlRegistro.escapar(s.getFechaCreacion()))
                .append("</fechaCreacion>\n");
        EstrategiaXmlRegistro.appendSolicitante(xml, "titularSolicitante", s.getClienteSolicitante());
        EstrategiaXmlRegistro.appendDominio(xml, "dominioATransferir", dominio);
        EstrategiaXmlRegistro.appendTarjeta(xml, dominio == null ? null : dominio.getTarjetaAsociada());
        xml.append("</solicitudTransferencia>");
        return xml.toString();
    }
}
