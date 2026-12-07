package com.chibchaweb.chibchaweb.service;

import com.chibchaweb.chibchaweb.exception.ConflictoRegistroException;
import com.chibchaweb.chibchaweb.dto.CrearSolicitudDominioRequest;
import com.chibchaweb.chibchaweb.dto.CrearTicketRequest;
import com.chibchaweb.chibchaweb.dto.RegistroTarjetaRequest;
import com.chibchaweb.chibchaweb.dto.ResumenClienteResponse;
import com.chibchaweb.chibchaweb.patrones.factory.ArchivoAdjunto;
import com.chibchaweb.chibchaweb.patrones.factory.CreatorCorreoSolicitudDominio;
import com.chibchaweb.chibchaweb.patrones.strategy.ExportadorSolicitudDominio;
import com.chibchaweb.chibchaweb.patrones.templatemethod.ValidadorTarjetasService;

import com.chibchaweb.chibchaweb.model.*;
import com.chibchaweb.chibchaweb.model.actores.Cliente;
import com.chibchaweb.chibchaweb.model.enums.*;
import com.chibchaweb.chibchaweb.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.Locale;

@Service
public class OperacionesClienteService {
    private static final Logger log = LoggerFactory.getLogger(OperacionesClienteService.class);
    private final DominioRepository dominioRepository;
    private final TarjetaRepository tarjetaRepository;
    private final TicketRepository ticketRepository;
    private final EntradaHistorialTicketRepository historialRepository;
    private final SolicitudDominioRepository solicitudRepository;
    private final ValidadorTarjetasService validadorTarjetas;
    private final ExportadorSolicitudDominio exportadorSolicitud;
    private final CreatorCorreoSolicitudDominio creatorCorreoSolicitud;
    private final String correoSolicitudesDominio;
    private final String directorioXmlSolicitudes;

    public OperacionesClienteService(DominioRepository dominioRepository, TarjetaRepository tarjetaRepository,
                                     TicketRepository ticketRepository,
                                     EntradaHistorialTicketRepository historialRepository,
                                     SolicitudDominioRepository solicitudRepository,
                                     ValidadorTarjetasService validadorTarjetas) {
        this(dominioRepository, tarjetaRepository, ticketRepository, historialRepository, solicitudRepository,
                validadorTarjetas, null, null, "valearpa1417@gmail.com", "xml-solicitudes");
    }

    @Autowired
    public OperacionesClienteService(DominioRepository dominioRepository, TarjetaRepository tarjetaRepository,
                                     TicketRepository ticketRepository,
                                     EntradaHistorialTicketRepository historialRepository,
                                     SolicitudDominioRepository solicitudRepository,
                                     ValidadorTarjetasService validadorTarjetas,
                                     ExportadorSolicitudDominio exportadorSolicitud,
                                     CreatorCorreoSolicitudDominio creatorCorreoSolicitud,
                                     @Value("${app.mail.solicitudes-dominio.to:valearpa1417@gmail.com}") String correoSolicitudesDominio,
                                     @Value("${app.solicitudes.xml-dir:xml-solicitudes}") String directorioXmlSolicitudes) {
        this.dominioRepository = dominioRepository;
        this.tarjetaRepository = tarjetaRepository;
        this.ticketRepository = ticketRepository;
        this.historialRepository = historialRepository;
        this.solicitudRepository = solicitudRepository;
        this.validadorTarjetas = validadorTarjetas;
        this.exportadorSolicitud = exportadorSolicitud;
        this.creatorCorreoSolicitud = creatorCorreoSolicitud;
        this.correoSolicitudesDominio = correoSolicitudesDominio;
        this.directorioXmlSolicitudes = directorioXmlSolicitudes;
    }

    @Transactional
    public ResumenClienteResponse.TarjetaRegistrada registrarTarjeta(Cliente cliente, RegistroTarjetaRequest request) {
        String numero = request.numero().replaceAll("[ -]", "");
        String[] vencimiento = request.vencimiento().split("/");
        YearMonth mes = YearMonth.of(2000 + Integer.parseInt(vencimiento[1]), Integer.parseInt(vencimiento[0]));
        String franquicia = validadorTarjetas.validarYObtenerFranquicia(numero, mes);
        if (!request.codigoSeguridad().matches("[0-9]{3}"))
            throw new IllegalArgumentException("El código de seguridad debe tener tres dígitos.");
        String numeroGuardado = "************" + numero.substring(numero.length() - 4);
        Tarjeta tarjeta = switch (franquicia) {
            case "VISA" -> new TarjetaVisa(numeroGuardado, request.titular().trim(), mes, cliente);
            case "MASTERCARD" -> new TarjetaMastercard(numeroGuardado, request.titular().trim(), mes, cliente);
            case "DINERS" -> new TarjetaDiners(numeroGuardado, request.titular().trim(), mes, cliente);
            default -> throw new IllegalStateException("Franquicia de tarjeta sin implementación.");
        };
        return tarjetaResponse(tarjetaRepository.save(tarjeta));
    }

    @Transactional
    public ResumenClienteResponse.SolicitudCliente crearSolicitud(Cliente cliente, CrearSolicitudDominioRequest request) {
        String nombre = request.nombreDominio().trim().toLowerCase(Locale.ROOT);
        if (dominioRepository.findByNombreIgnoreCase(nombre).isPresent())
            throw new ConflictoRegistroException("Ese dominio ya aparece registrado en el sistema.");
        Tarjeta tarjeta = tarjetaRepository.findById(request.idTarjeta())
                .orElseThrow(() -> new IllegalArgumentException("No se encontró la tarjeta seleccionada."));
        if (!tarjeta.getCliente().getIdUsuario().equals(cliente.getIdUsuario()))
            throw new IllegalArgumentException("La tarjeta seleccionada no pertenece a tu cuenta.");
        Dominio dominio = dominioRepository.save(new Dominio(nombre, LocalDate.now(), request.periodicidad(),
                request.planHosting(), request.plataforma(), calcularProximoPago(request.periodicidad()),
                cliente, tarjeta));
        SolicitudDominio solicitud = solicitudRepository.save(new SolicitudDominio(cliente, dominio,
                EstadoSolicitudDominio.EN_PROCESO, LocalDateTime.now(), request.tipo()));
        generarYEnviarXmlSolicitud(solicitud, dominio, cliente);
        return new ResumenClienteResponse.SolicitudCliente(solicitud.getIdSolicitudDominio(), nombre,
                solicitud.getTipo(), solicitud.getEstado(), solicitud.getFechaCreacion());
    }

    private void generarYEnviarXmlSolicitud(SolicitudDominio solicitud, Dominio dominio, Cliente cliente) {
        if (exportadorSolicitud == null) return;
        String xmlContenido = exportadorSolicitud.exportar(solicitud);
        byte[] xmlBytes = xmlContenido.getBytes(StandardCharsets.UTF_8);
        String prefijo = solicitud.getTipo() == TipoSolicitudDominio.TRANSFERENCIA
                ? "solicitud-transferencia-"
                : "solicitud-registro-";
        String idCorto = solicitud.getIdSolicitudDominio() == null
                ? "sin-id"
                : solicitud.getIdSolicitudDominio().toString().substring(0, 8);
        String dominioLimpio = dominio.getNombre().replaceAll("[^a-z0-9.-]", "_");
        String nombreArchivo = prefijo + dominioLimpio + "-" + idCorto + ".xml";

        guardarXmlEnDisco(nombreArchivo, xmlBytes);

        if (creatorCorreoSolicitud != null && correoSolicitudesDominio != null && !correoSolicitudesDominio.isBlank()) {
            ArchivoAdjunto adjunto = new ArchivoAdjunto(
                    nombreArchivo, FormatoArchivo.XML, xmlBytes, "application/xml");
            boolean enviado = creatorCorreoSolicitud.enviar(new CreatorCorreoSolicitudDominio.DatosSolicitudCorreo(
                    correoSolicitudesDominio.trim(),
                    solicitud.getTipo(),
                    dominio.getNombre(),
                    cliente.getNombre() + " " + cliente.getApellidos(),
                    cliente.getCorreo(),
                    String.valueOf(dominio.getPlanHosting()),
                    String.valueOf(dominio.getPlataforma()),
                    String.valueOf(dominio.getPeriodicidadPago()),
                    solicitud.getFechaCreacion(),
                    adjunto
            ));
            if (!enviado) {
                log.warn("La solicitud {} generó el archivo {} pero no pudo enviarse por correo a {}.",
                        solicitud.getIdSolicitudDominio(), nombreArchivo, correoSolicitudesDominio);
            }
        }
    }

    private void guardarXmlEnDisco(String nombreArchivo, byte[] xmlBytes) {
        if (directorioXmlSolicitudes == null || directorioXmlSolicitudes.isBlank()) return;
        try {
            Path carpeta = Path.of(directorioXmlSolicitudes);
            Files.createDirectories(carpeta);
            Files.write(carpeta.resolve(nombreArchivo), xmlBytes);
        } catch (IOException error) {
            log.warn("No se pudo guardar copia local del XML {}: {}", nombreArchivo, error.getMessage());
        }
    }

    public boolean dominioDisponible(String nombreDominio) {
        return dominioRepository.findByNombreIgnoreCase(nombreDominio.trim()).isEmpty();
    }

    @Transactional
    public ResumenClienteResponse.TicketCliente crearTicket(Cliente cliente, CrearTicketRequest request) {
        LocalDateTime ahora = LocalDateTime.now();
        Ticket ticket = new Ticket(request.asunto().trim(), request.descripcion().trim(),
                EstadoTicket.ABIERTO, ahora, ahora, NivelSoporte.SOPORTE_TECNICO,
                PrioridadTicket.MEDIA, cliente);
        ticket.setCategoria(request.categoria().trim());
        ticket = ticketRepository.save(ticket);
        historialRepository.save(new EntradaHistorialTicket(cliente,
                "Ticket creado por el cliente.", ahora, TipoEntradaTicket.COMENTARIO, ticket));
        return new ResumenClienteResponse.TicketCliente(ticket.getIdTicket(), ticket.getAsunto(),
                ticket.getEstado(), ticket.getPrioridad(), ticket.getFechaCreacion(), ticket.getFechaActualizacion());
    }

    private ResumenClienteResponse.TarjetaRegistrada tarjetaResponse(Tarjeta tarjeta) {
        return new ResumenClienteResponse.TarjetaRegistrada(tarjeta.getIdTarjeta(),
                tarjeta.getClass().getSimpleName().replace("Tarjeta", ""), tarjeta.getNumero(),
                tarjeta.getFechaVencimiento().toString(), tarjeta.getNombreTitular());
    }

    private LocalDate calcularProximoPago(PeriodicidadPago periodicidad) {
        return switch (periodicidad) {
            case MENSUAL -> LocalDate.now().plusMonths(1);
            case TRIMESTRAL -> LocalDate.now().plusMonths(3);
            case SEMESTRAL -> LocalDate.now().plusMonths(6);
            case ANUAL -> LocalDate.now().plusYears(1);
        };
    }
}
