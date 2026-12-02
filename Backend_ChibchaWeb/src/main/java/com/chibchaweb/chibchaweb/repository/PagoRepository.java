package com.chibchaweb.chibchaweb.repository;

import com.chibchaweb.chibchaweb.model.Pago;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface PagoRepository extends JpaRepository<Pago, UUID> {
}
