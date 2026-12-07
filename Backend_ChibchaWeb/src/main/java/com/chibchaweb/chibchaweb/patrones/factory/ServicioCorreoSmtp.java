package com.chibchaweb.chibchaweb.patrones.factory;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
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
    private final boolean claveConfigurada;

    public ServicioCorreoSmtp(JavaMailSender mailSender, String remitente) {
        this(mailSender, remitente, "test");
    }

    @Autowired
    public ServicioCorreoSmtp(JavaMailSender mailSender,
                              @Value("${app.mail.from:no-reply@chibchaweb.local}") String remitente,
                              @Value("${spring.mail.password:}") String smtpPassword) {
        this.mailSender = mailSender;
        this.remitente = remitente;
        this.claveConfigurada = smtpPassword != null && !smtpPassword.isBlank();
        if (!this.claveConfigurada) {
            log.warn("MAIL_PASSWORD está vacío; el envío de correos SMTP fallará hasta configurarlo.");
        }
    }

    @Override
    public boolean enviar(ProductCorreo correo) {
        if (!claveConfigurada) {
            log.error("No se puede enviar correo a {}: spring.mail.password (MAIL_PASSWORD) está vacío.",
                    correo.obtenerDestinatario());
            return false;
        }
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
            log.info("Correo enviado correctamente a {} (asunto: {})",
                    correo.obtenerDestinatario(), correo.obtenerAsunto());
            return true;
        } catch (MailException | MessagingException error) {
            log.error("No se pudo enviar un correo a {}; revisa la configuración SMTP: {}",
                    correo.obtenerDestinatario(), error.getMessage(), error);
            return false;
        }
    }
}
