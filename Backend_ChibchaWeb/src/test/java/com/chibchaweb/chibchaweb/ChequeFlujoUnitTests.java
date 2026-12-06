package com.chibchaweb.chibchaweb;

import com.chibchaweb.chibchaweb.dto.CrearSolicitudDominioRequest;
import com.chibchaweb.chibchaweb.dto.ResumenDistribuidorResponse;
import com.chibchaweb.chibchaweb.model.ChequePago;
import com.chibchaweb.chibchaweb.model.Dominio;
import com.chibchaweb.chibchaweb.model.Rol;
import com.chibchaweb.chibchaweb.model.SolicitudDominio;
import com.chibchaweb.chibchaweb.model.TarjetaVisa;
import com.chibchaweb.chibchaweb.model.actores.Cliente;
import com.chibchaweb.chibchaweb.model.actores.Distribuidor;
import com.chibchaweb.chibchaweb.model.enums.EstadoEnvioCheque;
import com.chibchaweb.chibchaweb.model.enums.EstadoSolicitudDominio;
import com.chibchaweb.chibchaweb.model.enums.FormatoArchivo;
import com.chibchaweb.chibchaweb.model.enums.PeriodicidadPago;
import com.chibchaweb.chibchaweb.model.enums.PlataformaServidor;
import com.chibchaweb.chibchaweb.model.enums.TipoPlanHosting;
import com.chibchaweb.chibchaweb.model.enums.TipoSolicitudDominio;
import com.chibchaweb.chibchaweb.patrones.factory.ArchivoAdjunto;
import com.chibchaweb.chibchaweb.patrones.factory.CreatorCorreoChequeDistribuidor;
import com.chibchaweb.chibchaweb.patrones.factory.ServicioCorreoSmtp;
import com.chibchaweb.chibchaweb.patrones.templatemethod.ValidadorTarjetasService;
import com.chibchaweb.chibchaweb.repository.DominioRepository;
import com.chibchaweb.chibchaweb.repository.EntradaHistorialTicketRepository;
import com.chibchaweb.chibchaweb.repository.SolicitudDominioRepository;
import com.chibchaweb.chibchaweb.repository.TarjetaRepository;
import com.chibchaweb.chibchaweb.repository.TicketRepository;
import com.chibchaweb.chibchaweb.service.GeneradorDocumentosChequeService;
import com.chibchaweb.chibchaweb.service.OperacionesClienteService;
import jakarta.mail.BodyPart;
import jakarta.mail.Multipart;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.Test;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Properties;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ChequeFlujoUnitTests {

    @Test
    void generaPdfRealYXmlValidoParaChequeDistribuidor() {
        var generador = new GeneradorDocumentosChequeService();
        Rol rol = new Rol("DISTRIBUIDOR");
        Distribuidor dist = new Distribuidor("Camilo", "Rojas", "DIS-01", "camilo@dist.co",
                "hash", 170, "Bogota", "Cra 7 #10-20", "3001112233", rol);
        dist.setCantidadDominiosAdministrados(25);
        dist.actualizarCategoria();
        ReflectionTestUtils.setField(dist, "idUsuario", UUID.randomUUID());

        YearMonth periodo = YearMonth.of(2026, 11);
        ChequePago cheque = new ChequePago("cheque-CHQ-123456.pdf", EstadoEnvioCheque.PENDIENTE,
                LocalDateTime.of(2026, 11, 15, 10, 30), periodo, new BigDecimal("42000.00"), dist);
        ReflectionTestUtils.setField(cheque, "idCheque", UUID.fromString("12345678-1234-1234-1234-1234567890ab"));

        var liquidacion = new ResumenDistribuidorResponse.LiquidacionActual(
                periodo, 25, new BigDecimal("420000.00"), new BigDecimal("0.10"),
                new BigDecimal("42000.00"), "BASICO", false);

        byte[] pdfBytes = generador.generarPdf(cheque, dist, liquidacion);
        String pdfTexto = new String(pdfBytes, StandardCharsets.ISO_8859_1);
        assertThat(pdfTexto).startsWith("%PDF-1.4");
        assertThat(pdfTexto).contains("COMPROBANTE DE PAGO DE COMISIONES");
        assertThat(pdfTexto).contains("CHQ-123456");
        assertThat(pdfTexto).contains("xref");
        assertThat(pdfTexto).endsWith("%%EOF\n");

        byte[] xmlBytes = generador.generarXml(cheque, dist, liquidacion);
        String xmlTexto = new String(xmlBytes, StandardCharsets.UTF_8);
        assertThat(xmlTexto).startsWith("<?xml version=\"1.0\" encoding=\"UTF-8\"?>");
        assertThat(xmlTexto).contains("<chequePago id=\"CHQ-123456\"");
        assertThat(xmlTexto).contains("<valorTotal moneda=\"COP\">42000.00</valorTotal>");
        assertThat(xmlTexto).contains("<correo>camilo@dist.co</correo>");
    }

    @Test
    void enviaCorreoConPdfYXmlAdjuntosYManejaFalloSmtp() throws Exception {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        MimeMessage mimeMessage = new MimeMessage(Session.getInstance(new Properties()));
        when(mailSender.createMimeMessage()).thenReturn(mimeMessage);

        ServicioCorreoSmtp servicioCorreo = new ServicioCorreoSmtp(mailSender, "pagos@chibchaweb.co");
        CreatorCorreoChequeDistribuidor creator = new CreatorCorreoChequeDistribuidor(servicioCorreo);

        ArchivoAdjunto pdf = new ArchivoAdjunto("cheque-CHQ-01.pdf", FormatoArchivo.PDF,
                "%PDF-1.4 demo".getBytes(StandardCharsets.ISO_8859_1), "application/pdf");
        ArchivoAdjunto xml = new ArchivoAdjunto("cheque-CHQ-01.xml", FormatoArchivo.XML,
                "<chequePago/>".getBytes(StandardCharsets.UTF_8), "application/xml");

        boolean enviado = creator.enviar(new CreatorCorreoChequeDistribuidor.DatosChequeCorreo(
                "distribuidor@chibchaweb.co",
                "Camilo Rojas",
                "CHQ-01",
                YearMonth.of(2026, 11),
                "BASICO",
                25,
                new BigDecimal("0.10"),
                new BigDecimal("42000.00"),
                pdf,
                xml
        ));

        assertThat(enviado).isTrue();
        verify(mailSender).send(mimeMessage);

        Multipart multipart = (Multipart) mimeMessage.getContent();
        List<String> adjuntos = new ArrayList<>();
        for (int i = 0; i < multipart.getCount(); i++) {
            BodyPart part = multipart.getBodyPart(i);
            if (part.getFileName() != null) {
                adjuntos.add(part.getFileName());
            }
        }
        assertThat(adjuntos).containsExactlyInAnyOrder("cheque-CHQ-01.pdf", "cheque-CHQ-01.xml");

        when(mailSender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));
        doThrow(new MailSendException("SMTP unavailable")).when(mailSender).send(any(MimeMessage.class));
        boolean falloControlado = creator.enviar(new CreatorCorreoChequeDistribuidor.DatosChequeCorreo(
                "distribuidor@chibchaweb.co", "Camilo Rojas", "CHQ-01",
                YearMonth.of(2026, 11), "BASICO", 25,
                new BigDecimal("0.10"), new BigDecimal("42000.00"), pdf, xml
        ));
        assertThat(falloControlado).isFalse();
    }

    @Test
    void solicitudDominioRegistraFechaYVinculaTarjetaDelCliente() {
        DominioRepository dominioRepo = mock(DominioRepository.class);
        TarjetaRepository tarjetaRepo = mock(TarjetaRepository.class);
        TicketRepository ticketRepo = mock(TicketRepository.class);
        EntradaHistorialTicketRepository historialRepo = mock(EntradaHistorialTicketRepository.class);
        SolicitudDominioRepository solicitudRepo = mock(SolicitudDominioRepository.class);

        var service = new OperacionesClienteService(
                dominioRepo, tarjetaRepo, ticketRepo, historialRepo, solicitudRepo, new ValidadorTarjetasService());

        UUID idCliente = UUID.randomUUID();
        UUID idTarjeta = UUID.randomUUID();
        Cliente cliente = new Cliente("Laura", "Mendez", "CC-100", "laura@chibcha.co",
                "hash", 170, "Bogota", "Calle 1", "3000000000", new Rol("CLIENTE"));
        ReflectionTestUtils.setField(cliente, "idUsuario", idCliente);

        TarjetaVisa tarjeta = new TarjetaVisa("************1111", "LAURA MENDEZ", YearMonth.now().plusYears(2), cliente);
        ReflectionTestUtils.setField(tarjeta, "idTarjeta", idTarjeta);

        when(dominioRepo.findByNombreIgnoreCase("nuevositio.co")).thenReturn(Optional.empty());
        when(tarjetaRepo.findById(idTarjeta)).thenReturn(Optional.of(tarjeta));
        when(dominioRepo.save(any(Dominio.class))).thenAnswer(inv -> inv.getArgument(0));
        when(solicitudRepo.save(any(SolicitudDominio.class))).thenAnswer(inv -> {
            SolicitudDominio s = inv.getArgument(0);
            ReflectionTestUtils.setField(s, "idSolicitudDominio", UUID.randomUUID());
            return s;
        });

        var res = service.crearSolicitud(cliente, new CrearSolicitudDominioRequest(
                "NuevoSitio.co", TipoSolicitudDominio.REGISTRO, TipoPlanHosting.ORO,
                PlataformaServidor.UNIX, PeriodicidadPago.ANUAL, idTarjeta));

        assertThat(res.dominio()).isEqualTo("nuevositio.co");
        assertThat(res.estado()).isEqualTo(EstadoSolicitudDominio.EN_PROCESO);

        var captor = org.mockito.ArgumentCaptor.forClass(Dominio.class);
        verify(dominioRepo).save(captor.capture());
        Dominio dominioGuardado = captor.getValue();
        assertThat(dominioGuardado.getFechaRegistro()).isEqualTo(LocalDate.now());
        assertThat(dominioGuardado.getTarjetaAsociada()).isSameAs(tarjeta);
    }

    @Test
    void validadorTarjetasReportaPasosTemplateMethodClaramente() {
        ValidadorTarjetasService validador = new ValidadorTarjetasService();
        assertThat(validador.validarYObtenerFranquicia("4111111111111111", YearMonth.now().plusYears(1)))
                .isEqualTo("VISA");
        assertThatThrownBy(() -> validador.validarYObtenerFranquicia("4111111111111111", YearMonth.now().minusMonths(1)))
                .hasMessageContaining("vencida");
        assertThatThrownBy(() -> validador.validarYObtenerFranquicia("4111111111111112", YearMonth.now().plusYears(1)))
                .hasMessageContaining("Luhn");
    }
}
