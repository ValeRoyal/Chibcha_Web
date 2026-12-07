package com.chibchaweb.chibchaweb.patrones.strategy;

import com.chibchaweb.chibchaweb.model.Dominio;
import com.chibchaweb.chibchaweb.model.SolicitudDominio;
import com.chibchaweb.chibchaweb.model.Tarjeta;
import com.chibchaweb.chibchaweb.model.actores.Cliente;
import org.springframework.stereotype.Component;

@Component
public class EstrategiaXmlRegistro implements EstrategiaExportacionXmlSolicitud {

    @Override
    public String exportar(SolicitudDominio s) {
        Dominio dominio = s.getDominioSolicitado();
        Cliente cliente = s.getClienteSolicitante();
        StringBuilder xml = new StringBuilder();
        xml.append("<solicitudDominio id=\"").append(escapar(s.getIdSolicitudDominio()))
                .append("\" tipo=\"REGISTRO\">\n");
        xml.append("  <estado>").append(escapar(s.getEstado())).append("</estado>\n");
        xml.append("  <fechaCreacion>").append(escapar(s.getFechaCreacion())).append("</fechaCreacion>\n");
        appendSolicitante(xml, "solicitante", cliente);
        appendDominio(xml, "dominio", dominio);
        appendTarjeta(xml, dominio == null ? null : dominio.getTarjetaAsociada());
        xml.append("</solicitudDominio>");
        return xml.toString();
    }

    static void appendSolicitante(StringBuilder xml, String etiquetaRaiz, Cliente cliente) {
        if (cliente == null) return;
        xml.append("  <").append(etiquetaRaiz).append(">\n");
        tag(xml, "    ", "idUsuario", cliente.getIdUsuario());
        tag(xml, "    ", "nombre", cliente.getNombre());
        tag(xml, "    ", "apellidos", cliente.getApellidos());
        tag(xml, "    ", "identificacion", cliente.getIdentificacion());
        tag(xml, "    ", "correo", cliente.getCorreo());
        tag(xml, "    ", "pais", cliente.getPais());
        tag(xml, "    ", "ciudad", cliente.getCiudad());
        tag(xml, "    ", "direccionResidencia", cliente.getDireccionResidencia());
        tag(xml, "    ", "telefono", cliente.getTelefono());
        xml.append("  </").append(etiquetaRaiz).append(">\n");
    }

    static void appendDominio(StringBuilder xml, String etiquetaRaiz, Dominio dominio) {
        if (dominio == null) return;
        xml.append("  <").append(etiquetaRaiz).append(">\n");
        tag(xml, "    ", "idDominio", dominio.getIdDominio());
        tag(xml, "    ", "nombre", dominio.getNombre());
        tag(xml, "    ", "fechaRegistro", dominio.getFechaRegistro());
        tag(xml, "    ", "planHosting", dominio.getPlanHosting());
        tag(xml, "    ", "plataforma", dominio.getPlataforma());
        tag(xml, "    ", "periodicidadPago", dominio.getPeriodicidadPago());
        tag(xml, "    ", "proximaFechaPago", dominio.getProximaFechaPago());
        xml.append("  </").append(etiquetaRaiz).append(">\n");
    }

    static void appendTarjeta(StringBuilder xml, Tarjeta tarjeta) {
        if (tarjeta == null) return;
        String franquicia = tarjeta.getClass().getSimpleName().replace("Tarjeta", "");
        xml.append("  <tarjetaPago>\n");
        tag(xml, "    ", "idTarjeta", tarjeta.getIdTarjeta());
        tag(xml, "    ", "franquicia", franquicia);
        tag(xml, "    ", "numeroEnmascarado", tarjeta.getNumero());
        tag(xml, "    ", "nombreTitular", tarjeta.getNombreTitular());
        tag(xml, "    ", "fechaVencimiento", tarjeta.getFechaVencimiento());
        xml.append("  </tarjetaPago>\n");
    }

    static void tag(StringBuilder xml, String indent, String nombre, Object valor) {
        xml.append(indent).append('<').append(nombre).append('>')
                .append(escapar(valor))
                .append("</").append(nombre).append(">\n");
    }

    static String escapar(Object valor) {
        if (valor == null) return "";
        return valor.toString()
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&apos;");
    }
}
