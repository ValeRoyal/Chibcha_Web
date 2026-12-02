package com.chibchaweb.chibchaweb.repository;

import com.chibchaweb.chibchaweb.model.EntradaHistorialTicket;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
import java.util.List;

public interface EntradaHistorialTicketRepository extends JpaRepository<EntradaHistorialTicket, UUID> {
    List<EntradaHistorialTicket> findByTicket_IdTicketOrderByFechaCreacionAsc(UUID idTicket);
}
