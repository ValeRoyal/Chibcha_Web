package com.chibchaweb.chibchaweb.model;


import com.chibchaweb.chibchaweb.model.enums.EstadoPago;
import com.chibchaweb.chibchaweb.model.enums.PeriodicidadPago;
import com.chibchaweb.chibchaweb.model.actores.Cliente;
import jakarta.persistence.*;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "recibo")
public class Recibo {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_recibo", nullable = false, updatable = false)
    private UUID idRecibo;

    @Setter
    @Column(name = "concepto")
    private String concepto;

    @Setter
    @ManyToOne
    @JoinColumn(name = "id_dominio", nullable = false)
    private Dominio dominio;

    @Setter
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_cliente", nullable = false)
    private Cliente cliente;

    @Setter
    @Enumerated(EnumType.STRING)
    @Column(name = "estado_pago")
    private EstadoPago estadoPago;

    @Setter
    @Column(name = "fecha_emision")
    private LocalDateTime fechaEmision;

    @Setter
    @Enumerated(EnumType.STRING)
    @Column(name = "periodicidad")
    private PeriodicidadPago periodicidad;

    @Setter
    @Column(name = "valor", precision = 12, scale = 2)
    private BigDecimal valor;

    protected Recibo() {
    }

    public Recibo(String concepto, Dominio dominio, Cliente cliente, EstadoPago estadoPago,
                  LocalDateTime fechaEmision, PeriodicidadPago periodicidad, BigDecimal valor) {
        this.concepto = concepto;
        this.dominio = dominio;
        this.cliente = cliente;
        this.estadoPago = estadoPago;
        this.fechaEmision = fechaEmision;
        this.periodicidad = periodicidad;
        this.valor = valor;
    }

    public UUID getIdRecibo() {
        return idRecibo;
    }

    public String getConcepto() {
        return concepto;
    }

    public Dominio getDominio() {
        return dominio;
    }

    public EstadoPago getEstadoPago() {
        return estadoPago;
    }

    public LocalDateTime getFechaEmision() {
        return fechaEmision;
    }

    public PeriodicidadPago getPeriodicidad() {
        return periodicidad;
    }

    public BigDecimal getValor() {
        return valor;
    }

    public Cliente getCliente() {
        return cliente;
    }
}

