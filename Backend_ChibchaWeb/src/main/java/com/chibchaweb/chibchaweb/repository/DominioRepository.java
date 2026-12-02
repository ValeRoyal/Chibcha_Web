package com.chibchaweb.chibchaweb.repository;

import com.chibchaweb.chibchaweb.model.Dominio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;
import java.util.Optional;

public interface DominioRepository extends JpaRepository<Dominio, UUID> {
    Optional<Dominio> findByNombreIgnoreCase(String nombre);
    List<Dominio> findByCliente_IdUsuarioOrderByNombre(UUID idCliente);
}
