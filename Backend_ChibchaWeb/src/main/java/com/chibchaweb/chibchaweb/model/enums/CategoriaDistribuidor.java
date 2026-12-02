package com.chibchaweb.chibchaweb.model.enums;

import java.math.BigDecimal;

public enum CategoriaDistribuidor {
    BASICO(new BigDecimal("0.10")),
    PREMIUM(new BigDecimal("0.15"));

    private final BigDecimal porcentajeComision;

    CategoriaDistribuidor(BigDecimal porcentajeComision) {
        this.porcentajeComision = porcentajeComision;
    }

    public BigDecimal obtenerPorcentajeComision() {
        return porcentajeComision;
    }
}
