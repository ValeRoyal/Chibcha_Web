package com.chibchaweb.chibchaweb.patrones.factory;

import com.chibchaweb.chibchaweb.model.enums.TipoSolicitudDominio;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class CreatorCorreoSolicitudDominio
        extends CreatorGestorEnvioCorreo<CreatorCorreoSolicitudDominio.DatosSolicitudCorreo> {

    public CreatorCorreoSolicitudDominio(ServicioCorreo servicioCorreo) {
        super(servicioCorreo);
    }

    @Override
    protected ProductCorreo crearCorreo(DatosSolicitudCorreo datos) {
        String etiquetaTipo = datos.tipo() == TipoSolicitudDominio.TRANSFERENCIA
                ? "Transferencia de dominio"
                : "Registro de dominio nuevo";
        String asunto = "ChibchaWeb · XML " + etiquetaTipo + " · " + datos.nombreDominio();
        String cuerpo = "Se ha generado una nueva solicitud en ChibchaWeb:\n\n"
                + "- Tipo de solicitud: " + etiquetaTipo + "\n"
                + "- Dominio: " + datos.nombreDominio() + "\n"
                + "- Solicitante: " + datos.nombreCliente() + " (" + datos.correoCliente() + ")\n"
                + "- Plan / Plataforma / Periodicidad: " + datos.plan() + " · "
                + datos.plataforma() + " · " + datos.periodicidad() + "\n"
                + "- Fecha de solicitud: " + datos.fechaCreacion() + "\n\n"
                + "Se adjunta el archivo XML correspondiente (" + datos.adjuntoXml().nombreArchivo() + ").\n\n"
                + "Atentamente,\n"
                + "ChibchaWeb";
        return new CorreoSolicitudDominio(
                datos.destinatario(),
                asunto,
                cuerpo,
                List.of(datos.adjuntoXml())
        );
    }

    public record DatosSolicitudCorreo(
            String destinatario,
            TipoSolicitudDominio tipo,
            String nombreDominio,
            String nombreCliente,
            String correoCliente,
            String plan,
            String plataforma,
            String periodicidad,
            LocalDateTime fechaCreacion,
            ArchivoAdjunto adjuntoXml
    ) {}
}
