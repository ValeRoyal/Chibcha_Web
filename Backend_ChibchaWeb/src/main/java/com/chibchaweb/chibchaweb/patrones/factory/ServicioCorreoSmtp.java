package com.chibchaweb.chibchaweb.patrones.factory;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.List;

@Service
public class ServicioCorreoSmtp implements ServicioCorreo {
    private static final Logger log = LoggerFactory.getLogger(ServicioCorreoSmtp.class);
    private final JavaMailSender mailSender;
    private final String remitente;

    public ServicioCorreoSmtp(JavaMailSender mailSender,
                              @Value("${app.mail.from:no-reply@chibchaweb.local}") String remitente) {
        this.mailSender = mailSender;
        this.remitente = remitente;
    }

    @Override
    public boolean enviar(ProductCorreo correo) {
        List<ArchivoAdjunto> adjuntos = correo.obtenerAdjuntos() == null ? List.of() : correo.obtenerAdjuntos();
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(
                    mimeMessage,
                    !adjuntos.isEmpty(),
                    StandardCharsets.UTF_8.name()
            );
            helper.setFrom(remitente);
            helper.setTo(correo.obtenerDestinatario());
            helper.setSubject(correo.obtenerAsunto());
            helper.setText(correo.obtenerCuerpo(), false);
            for (ArchivoAdjunto adjunto : adjuntos) {
                helper.addAttachment(
                        adjunto.nombreArchivo(),
                        new ByteArrayResource(adjunto.contenido()),
                        adjunto.contentType()
                );
            }
            mailSender.send(mimeMessage);
            return true;
        } catch (MailException | MessagingException error) {
            log.warn("No se pudo enviar un correo a {}; revisa la configuración SMTP ({})",
                    correo.obtenerDestinatario(), error.getMessage());
            return false;
        }
    }
}
