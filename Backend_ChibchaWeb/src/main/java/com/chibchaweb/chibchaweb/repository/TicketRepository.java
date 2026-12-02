package com.chibchaweb.chibchaweb.repository;

import com.chibchaweb.chibchaweb.model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;
import com.chibchaweb.chibchaweb.model.enums.NivelSoporte;

public interface TicketRepository extends JpaRepository<Ticket, UUID> {
    List<Ticket> findByCliente_IdUsuarioOrderByFechaCreacionDesc(UUID idCliente);
    List<Ticket> findByNivelSoporteActualOrderByFechaCreacionAsc(NivelSoporte nivelSoporteActual);
}
