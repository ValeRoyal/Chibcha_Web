package com.chibchaweb.chibchaweb.repository;

import com.chibchaweb.chibchaweb.model.TokenRecuperacion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface TokenRecuperacionRepository extends JpaRepository<TokenRecuperacion, UUID> {
    Optional<TokenRecuperacion> findByToken(String token);
}
