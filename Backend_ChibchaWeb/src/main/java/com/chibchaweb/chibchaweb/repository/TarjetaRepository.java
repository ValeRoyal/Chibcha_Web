package com.chibchaweb.chibchaweb.repository;

import com.chibchaweb.chibchaweb.model.Tarjeta;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface TarjetaRepository extends JpaRepository<Tarjeta, UUID> {
    List<Tarjeta> findByCliente_IdUsuario(UUID idCliente);
}
