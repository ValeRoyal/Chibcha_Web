package com.chibchaweb.chibchaweb.repository;

import com.chibchaweb.chibchaweb.model.ChequePago;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

public interface ChequePagoRepository extends JpaRepository<ChequePago, UUID> {
    List<ChequePago> findByDistribuidor_IdUsuarioOrderByFechaGeneracionDesc(UUID idDistribuidor);

    boolean existsByDistribuidor_IdUsuarioAndPeriodoPago(UUID idDistribuidor, YearMonth periodoPago);
}
