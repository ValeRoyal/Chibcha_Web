package com.chibchaweb.chibchaweb.repository;

import com.chibchaweb.chibchaweb.model.SolicitudDominio;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
import java.util.List;
import com.chibchaweb.chibchaweb.model.enums.EstadoSolicitudDominio;

public interface SolicitudDominioRepository extends JpaRepository<SolicitudDominio, UUID> {
    List<SolicitudDominio> findByClienteSolicitante_IdUsuarioOrderByFechaCreacionDesc(UUID idCliente);
    List<SolicitudDominio> findByEstadoOrderByFechaCreacionAsc(EstadoSolicitudDominio estado);
    List<SolicitudDominio> findByDominioSolicitado_IdDominio(UUID idDominio);
}
