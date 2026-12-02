package com.chibchaweb.chibchaweb.access;

import com.chibchaweb.chibchaweb.access.dto.ResumenClienteResponse;
import com.chibchaweb.chibchaweb.model.*;
import com.chibchaweb.chibchaweb.model.actores.Cliente;
import com.chibchaweb.chibchaweb.repository.*;
import com.chibchaweb.chibchaweb.model.enums.EstadoSolicitudDominio;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ConsultaClienteService {
    private final UsuarioRepository usuarioRepository;
    private final DominioRepository dominioRepository;
    private final TarjetaRepository tarjetaRepository;
    private final ReciboRepository reciboRepository;
    private final TicketRepository ticketRepository;
    private final SolicitudDominioRepository solicitudRepository;

    public ConsultaClienteService(UsuarioRepository usuarioRepository,
                                  DominioRepository dominioRepository,
                                  TarjetaRepository tarjetaRepository,
                                  ReciboRepository reciboRepository,
                                  TicketRepository ticketRepository,
                                  SolicitudDominioRepository solicitudRepository) {
        this.usuarioRepository = usuarioRepository;
        this.dominioRepository = dominioRepository;
        this.tarjetaRepository = tarjetaRepository;
        this.reciboRepository = reciboRepository;
        this.ticketRepository = ticketRepository;
        this.solicitudRepository = solicitudRepository;
    }

    @Transactional(readOnly = true)
    public ResumenClienteResponse consultar(String correoAutenticado) {
        Cliente cliente = usuarioRepository.findByCorreoIgnoreCase(correoAutenticado)
                .filter(Cliente.class::isInstance)
                .map(Cliente.class::cast)
                .orElseThrow(() -> new EntityNotFoundException("No se encontró el perfil del cliente."));
        UUID idCliente = cliente.getIdUsuario();

        var perfil = new ResumenClienteResponse.Perfil(cliente.getIdUsuario(), cliente.getNombre(),
                cliente.getApellidos(), cliente.getIdentificacion(), cliente.getCorreo(),
                cliente.getPais(), cliente.getCiudad(), cliente.getDireccionResidencia(),
                cliente.getTelefono());
        List<ResumenClienteResponse.ServicioDominio> dominios = dominioRepository
                .findByCliente_IdUsuarioOrderByNombre(idCliente).stream()
                .filter(dominio -> {
                    var solicitudesDominio = solicitudRepository.findByDominioSolicitado_IdDominio(dominio.getIdDominio());
                    return solicitudesDominio.isEmpty() || solicitudesDominio.stream()
                            .anyMatch(s -> s.getEstado() == EstadoSolicitudDominio.ACEPTADA);
                }).map(this::toDominio).toList();
        List<ResumenClienteResponse.TarjetaRegistrada> tarjetas = tarjetaRepository
                .findByCliente_IdUsuario(idCliente).stream().map(this::toTarjeta).toList();
        List<ResumenClienteResponse.ReciboCliente> recibos = reciboRepository
                .findByCliente_IdUsuarioOrderByFechaEmisionDesc(idCliente).stream()
                .map(this::toRecibo).toList();
        List<ResumenClienteResponse.TicketCliente> tickets = ticketRepository
                .findByCliente_IdUsuarioOrderByFechaCreacionDesc(idCliente).stream()
                .map(this::toTicket).toList();
        List<ResumenClienteResponse.SolicitudCliente> solicitudes = solicitudRepository
                .findByClienteSolicitante_IdUsuarioOrderByFechaCreacionDesc(idCliente).stream()
                .map(solicitud -> new ResumenClienteResponse.SolicitudCliente(
                        solicitud.getIdSolicitudDominio(), solicitud.getDominioSolicitado().getNombre(),
                        solicitud.getTipo(), solicitud.getEstado(), solicitud.getFechaCreacion())).toList();
        return new ResumenClienteResponse(perfil, dominios, tarjetas, recibos, tickets, solicitudes);
    }

    private ResumenClienteResponse.ServicioDominio toDominio(Dominio dominio) {
        return new ResumenClienteResponse.ServicioDominio(dominio.getIdDominio(), dominio.getNombre(),
                dominio.getFechaRegistro(), dominio.getPlanHosting(),
                dominio.getPlataforma() == com.chibchaweb.chibchaweb.model.enums.PlataformaServidor.LINUX
                        ? com.chibchaweb.chibchaweb.model.enums.PlataformaServidor.UNIX : dominio.getPlataforma(),
                dominio.getPeriodicidadPago(), dominio.getProximaFechaPago());
    }

    private ResumenClienteResponse.TarjetaRegistrada toTarjeta(Tarjeta tarjeta) {
        String numero = tarjeta.getNumero() == null ? "" : tarjeta.getNumero().replaceAll("\\s+", "");
        String enmascarado = "•••• " + (numero.length() <= 4 ? numero : numero.substring(numero.length() - 4));
        String franquicia = tarjeta.getClass().getSimpleName().replace("Tarjeta", "");
        return new ResumenClienteResponse.TarjetaRegistrada(tarjeta.getIdTarjeta(), franquicia,
                enmascarado, tarjeta.getFechaVencimiento() == null
                ? null : tarjeta.getFechaVencimiento().toString(), tarjeta.getNombreTitular());
    }

    private ResumenClienteResponse.ReciboCliente toRecibo(Recibo recibo) {
        return new ResumenClienteResponse.ReciboCliente(recibo.getIdRecibo(),
                recibo.getDominio() == null ? null : recibo.getDominio().getNombre(),
                recibo.getConcepto(), recibo.getValor(), recibo.getEstadoPago(),
                recibo.getFechaEmision(), recibo.getPeriodicidad());
    }

    private ResumenClienteResponse.TicketCliente toTicket(Ticket ticket) {
        return new ResumenClienteResponse.TicketCliente(ticket.getIdTicket(), ticket.getAsunto(),
                ticket.getEstado(), ticket.getPrioridad(), ticket.getFechaCreacion(),
                ticket.getFechaActualizacion());
    }
}
