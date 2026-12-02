package com.chibchaweb.chibchaweb.repository;

import com.chibchaweb.chibchaweb.model.Recibo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ReciboRepository extends JpaRepository<Recibo, UUID> {
    List<Recibo> findByCliente_IdUsuarioOrderByFechaEmisionDesc(UUID idCliente);
}
