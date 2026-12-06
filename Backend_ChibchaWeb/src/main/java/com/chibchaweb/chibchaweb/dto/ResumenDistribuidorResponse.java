package com.chibchaweb.chibchaweb.dto;

import com.chibchaweb.chibchaweb.model.enums.EstadoEnvioCheque;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

public record ResumenDistribuidorResponse(
        DistribuidorResumenResponse distribuidor,
        List<Cheque> cheques,
        LiquidacionActual liquidacion
) {
    public record Cheque(UUID id, String documento, EstadoEnvioCheque estado,
                         LocalDateTime fechaGeneracion, YearMonth periodo, BigDecimal valor) {}

    public record LiquidacionActual(
            YearMonth periodo,
            int dominiosActivos,
            BigDecimal montoBase,
            BigDecimal porcentajeComision,
            BigDecimal valorComision,
            String categoria,
            boolean chequeYaGenerado
    ) {}
}
