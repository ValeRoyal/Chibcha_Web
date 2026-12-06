package com.chibchaweb.chibchaweb.service;

import com.chibchaweb.chibchaweb.patrones.strategy.ExportadorSolicitudDominio;
import com.chibchaweb.chibchaweb.dto.SolicitudDominioResponse;

import com.chibchaweb.chibchaweb.model.Dominio;
import com.chibchaweb.chibchaweb.model.SolicitudDominio;
import com.chibchaweb.chibchaweb.model.enums.EstadoSolicitudDominio;
import com.chibchaweb.chibchaweb.repository.DominioRepository;
import com.chibchaweb.chibchaweb.repository.SolicitudDominioRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class GestionSolicitudesDominioService {
    private final SolicitudDominioRepository repository;
    private final DominioRepository dominioRepository;
    private final ExportadorSolicitudDominio exportador;
    public GestionSolicitudesDominioService(SolicitudDominioRepository repository,
                                            DominioRepository dominioRepository,
                                            ExportadorSolicitudDominio exportador) {
        this.repository = repository;
        this.dominioRepository = dominioRepository;
        this.exportador = exportador;
    }

    @Transactional(readOnly = true)
    public List<SolicitudDominioResponse> listar() {
        return repository.findAll().stream().map(this::respuesta).toList();
    }
    @Transactional(readOnly = true)
    public SolicitudDominioResponse consultar(UUID id) { return respuesta(obtener(id)); }
    @Transactional
    public SolicitudDominioResponse decidir(UUID id, EstadoSolicitudDominio estado) {
        if (estado == EstadoSolicitudDominio.EN_PROCESO) throw new IllegalArgumentException("Selecciona ACEPTADA o RECHAZADA.");
        SolicitudDominio solicitud = obtener(id);
        solicitud.setEstado(estado);
        if (estado == EstadoSolicitudDominio.ACEPTADA) {
            Dominio dominio = solicitud.getDominioSolicitado();
            if (dominio.getFechaRegistro() == null) {
                dominio.setFechaRegistro(LocalDate.now());
                dominioRepository.save(dominio);
            }
        }
        return respuesta(repository.save(solicitud));
    }
    @Transactional(readOnly = true)
    public String exportarXml(UUID id) { return exportador.exportar(obtener(id)); }

    private SolicitudDominio obtener(UUID id) {
        return repository.findById(id).orElseThrow(() -> new EntityNotFoundException("No se encontró la solicitud."));
    }
    private SolicitudDominioResponse respuesta(SolicitudDominio s) {
        var d = s.getDominioSolicitado();
        return new SolicitudDominioResponse(s.getIdSolicitudDominio(), d.getNombre(),
                s.getClienteSolicitante().getNombre() + " " + s.getClienteSolicitante().getApellidos(),
                s.getClienteSolicitante().getCorreo(), s.getTipo(), s.getEstado(), s.getFechaCreacion(),
                d.getPlanHosting(), d.getPlataforma(), d.getPeriodicidadPago());
    }
}
