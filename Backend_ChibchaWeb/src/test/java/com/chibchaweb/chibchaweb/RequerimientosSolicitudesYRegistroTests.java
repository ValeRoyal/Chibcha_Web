package com.chibchaweb.chibchaweb;

import com.chibchaweb.chibchaweb.dto.CrearSolicitudDominioRequest;
import com.chibchaweb.chibchaweb.exception.LimiteRegistroExcedidoException;
import com.chibchaweb.chibchaweb.model.Dominio;
import com.chibchaweb.chibchaweb.model.Rol;
import com.chibchaweb.chibchaweb.model.SolicitudDominio;
import com.chibchaweb.chibchaweb.model.TarjetaVisa;
import com.chibchaweb.chibchaweb.model.actores.Cliente;
import com.chibchaweb.chibchaweb.model.enums.PeriodicidadPago;
import com.chibchaweb.chibchaweb.model.enums.PlataformaServidor;
import com.chibchaweb.chibchaweb.model.enums.TipoPlanHosting;
import com.chibchaweb.chibchaweb.model.enums.TipoSolicitudDominio;
import com.chibchaweb.chibchaweb.patrones.factory.CreatorCorreoSolicitudDominio;
import com.chibchaweb.chibchaweb.patrones.factory.ServicioCorreoSmtp;
import com.chibchaweb.chibchaweb.patrones.strategy.EstrategiaXmlRegistro;
import com.chibchaweb.chibchaweb.patrones.strategy.EstrategiaXmlTransferencia;
import com.chibchaweb.chibchaweb.patrones.strategy.ExportadorSolicitudDominio;
import com.chibchaweb.chibchaweb.patrones.templatemethod.ValidadorTarjetasService;
import com.chibchaweb.chibchaweb.repository.DominioRepository;
import com.chibchaweb.chibchaweb.repository.EntradaHistorialTicketRepository;
import com.chibchaweb.chibchaweb.repository.SolicitudDominioRepository;
import com.chibchaweb.chibchaweb.repository.TarjetaRepository;
import com.chibchaweb.chibchaweb.repository.TicketRepository;
import com.chibchaweb.chibchaweb.service.LimitadorRegistroService;
import com.chibchaweb.chibchaweb.service.OperacionesClienteService;
import jakarta.mail.BodyPart;
import jakarta.mail.Multipart;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Clock;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import java.util.Properties;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class RequerimientosSolicitudesYRegistroTests {

    @Test
    void limitadorRegistroBloqueaMasDe30IntentosCada30Segundos() {
        MutableClock clock = new MutableClock(Instant.parse("2026-12-06T12:00:00Z"));
        LimitadorRegistroService limitador = new LimitadorRegistroService(30, 30, clock);

        for (int i = 0; i < 30; i++) {
            limitador.validarYRegistrarIntento();
        }
        assertThatThrownBy(limitador::validarYRegistrarIntento)
                .isInstanceOf(LimiteRegistroExcedidoException.class)
                .hasMessageContaining("30");

        clock.advanceSeconds(31);
        limitador.validarYRegistrarIntento();
    }

    @Test
    void creaYEnviaXmlDistintosParaRegistroYTransferencia(@TempDir Path tempDir) throws Exception {
        DominioRepository dominioRepo = mock(DominioRepository.class);
        TarjetaRepository tarjetaRepo = mock(TarjetaRepository.class);
        TicketRepository ticketRepo = mock(TicketRepository.class);
        EntradaHistorialTicketRepository historialRepo = mock(EntradaHistorialTicketRepository.class);
        SolicitudDominioRepository solicitudRepo = mock(SolicitudDominioRepository.class);

        JavaMailSender mailSender = mock(JavaMailSender.class);
        when(mailSender.createMimeMessage()).thenAnswer(inv -> new MimeMessage(Session.getInstance(new Properties())));
        ServicioCorreoSmtp servicioCorreo = new ServicioCorreoSmtp(mailSender, "valearpa1403@gmail.com");
        CreatorCorreoSolicitudDominio creatorCorreo = new CreatorCorreoSolicitudDominio(servicioCorreo);
        ExportadorSolicitudDominio exportador = new ExportadorSolicitudDominio(
                new EstrategiaXmlRegistro(), new EstrategiaXmlTransferencia());

        var service = new OperacionesClienteService(
                dominioRepo, tarjetaRepo, ticketRepo, historialRepo, solicitudRepo,
                new ValidadorTarjetasService(), exportador, creatorCorreo,
                "valearpa1417@gmail.com", tempDir.toString());

        UUID idCliente = UUID.randomUUID();
        UUID idTarjeta = UUID.randomUUID();
        Cliente cliente = new Cliente("Valeria", "Aguilar", "CC-999", "cliente@chibcha.co",
                "hash", 170, "Bogota", "Calle 10", "3001112233", new Rol("CLIENTE"));
        ReflectionTestUtils.setField(cliente, "idUsuario", idCliente);

        TarjetaVisa tarjeta = new TarjetaVisa("************4242", "VALERIA AGUILAR", YearMonth.now().plusYears(2), cliente);
        ReflectionTestUtils.setField(tarjeta, "idTarjeta", idTarjeta);

        when(dominioRepo.findByNombreIgnoreCase(any())).thenReturn(Optional.empty());
        when(tarjetaRepo.findById(idTarjeta)).thenReturn(Optional.of(tarjeta));
        when(dominioRepo.save(any(Dominio.class))).thenAnswer(inv -> {
            Dominio d = inv.getArgument(0);
            ReflectionTestUtils.setField(d, "idDominio", UUID.randomUUID());
            return d;
        });
        when(solicitudRepo.save(any(SolicitudDominio.class))).thenAnswer(inv -> {
            SolicitudDominio s = inv.getArgument(0);
            ReflectionTestUtils.setField(s, "idSolicitudDominio", UUID.randomUUID());
            return s;
        });

        service.crearSolicitud(cliente, new CrearSolicitudDominioRequest(
                "registro-prueba.co", TipoSolicitudDominio.REGISTRO, TipoPlanHosting.ORO,
                PlataformaServidor.UNIX, PeriodicidadPago.ANUAL, idTarjeta));

        service.crearSolicitud(cliente, new CrearSolicitudDominioRequest(
                "traslado-prueba.co", TipoSolicitudDominio.TRANSFERENCIA, TipoPlanHosting.PLATINO,
                PlataformaServidor.WINDOWS, PeriodicidadPago.MENSUAL, idTarjeta));

        List<Path> archivosXml;
        try (var stream = Files.list(tempDir)) {
            archivosXml = stream.toList();
        }
        assertThat(archivosXml).hasSize(2);

        Path archivoRegistro = archivosXml.stream()
                .filter(p -> p.getFileName().toString().startsWith("solicitud-registro-"))
                .findFirst().orElseThrow();
        Path archivoTransfer = archivosXml.stream()
                .filter(p -> p.getFileName().toString().startsWith("solicitud-transferencia-"))
                .findFirst().orElseThrow();

        String xmlReg = Files.readString(archivoRegistro, StandardCharsets.UTF_8);
        String xmlTrf = Files.readString(archivoTransfer, StandardCharsets.UTF_8);

        assertThat(xmlReg).contains("<solicitudDominio").contains("tipo=\"REGISTRO\"")
                .contains("<solicitante>").contains("<dominio>").contains("<tarjetaPago>")
                .contains("registro-prueba.co").contains("4242").contains("ORO");

        assertThat(xmlTrf).contains("<solicitudTransferencia").contains("tipo=\"TRANSFERENCIA\"")
                .contains("<tipoOperacion>TRANSFERENCIA_DOMINIO</tipoOperacion>")
                .contains("<titularSolicitante>").contains("<dominioATransferir>").contains("<tarjetaPago>")
                .contains("traslado-prueba.co").contains("PLATINO").contains("WINDOWS");

        var msgCaptor = org.mockito.ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender, org.mockito.Mockito.times(2)).send(msgCaptor.capture());
        MimeMessage ultimo = msgCaptor.getAllValues().get(1);
        assertThat(ultimo.getAllRecipients()[0].toString()).isEqualTo("valearpa1417@gmail.com");
        Multipart mp = (Multipart) ultimo.getContent();
        boolean tieneXml = false;
        for (int i = 0; i < mp.getCount(); i++) {
            BodyPart bp = mp.getBodyPart(i);
            if (bp.getFileName() != null && bp.getFileName().endsWith(".xml")) {
                tieneXml = true;
            }
        }
        assertThat(tieneXml).isTrue();
    }

    private static final class MutableClock extends Clock {
        private Instant current;
        private MutableClock(Instant initial) { this.current = initial; }
        void advanceSeconds(long seconds) { this.current = this.current.plusSeconds(seconds); }
        @Override public ZoneId getZone() { return ZoneId.of("UTC"); }
        @Override public Clock withZone(ZoneId zone) { return this; }
        @Override public Instant instant() { return current; }
    }
}
