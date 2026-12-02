package com.chibchaweb.chibchaweb.repository;

import com.chibchaweb.chibchaweb.model.actores.Distribuidor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface DistribuidorRepository extends JpaRepository<Distribuidor, UUID> {
}
