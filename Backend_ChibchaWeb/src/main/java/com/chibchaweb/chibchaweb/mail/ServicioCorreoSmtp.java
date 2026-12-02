package com.chibchaweb.chibchaweb.mail;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class ServicioCorreoSmtp implements ServicioCorreo {
    private static final Logger log = LoggerFactory.getLogger(ServicioCorreoSmtp.class);
    private final JavaMailSender mailSender;
    private final String remitente;

    public ServicioCorreoSmtp(JavaMailSender mailSender,
                              @Value("${app.mail.from}") String remitente) {
        this.mailSender = mailSender;
        this.remitente = remitente;
    }

    @Override
    public boolean enviar(ProductCorreo correo) {
        SimpleMailMessage mensaje = new SimpleMailMessage();
        mensaje.setFrom(remitente);
        mensaje.setTo(correo.obtenerDestinatario());
        mensaje.setSubject(correo.obtenerAsunto());
        mensaje.setText(correo.obtenerCuerpo());
        try {
            mailSender.send(mensaje);
            return true;
        } catch (MailException error) {
            log.warn("No se pudo enviar un correo; revisa la configuración SMTP.");
            return false;
        }
    }
}
