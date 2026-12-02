package com.chibchaweb.chibchaweb.access.dto;

import com.chibchaweb.chibchaweb.model.enums.EstadoEnvioCheque;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

public record ResumenDistribuidorResponse(DistribuidorResumenResponse distribuidor, List<Cheque> cheques) {
    public record Cheque(UUID id, String documento, EstadoEnvioCheque estado,
                         LocalDateTime fechaGeneracion, YearMonth periodo, BigDecimal valor) {}
}
