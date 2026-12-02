package com.chibchaweb.chibchaweb.model;

import com.chibchaweb.chibchaweb.model.actores.Cliente;

import jakarta.persistence.*;
import lombok.Setter;

import java.time.YearMonth;
import java.util.UUID;

@Entity
@Table(name = "tarjeta")
@Inheritance(strategy = InheritanceType.JOINED)
public abstract class Tarjeta {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_tarjeta", nullable = false, updatable = false)
    private UUID idTarjeta;

    @Setter
    @Column(name = "numero", nullable = false)
    private String numero;

    @Setter
    @Column(name = "nombre_titular", length = 120)
    private String nombreTitular;

    @Setter
    @Column(name = "fecha_vencimiento")
    private YearMonth fechaVencimiento;

    @Setter
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_cliente", nullable = false)
    private Cliente cliente;

    protected Tarjeta() {
    }

    protected Tarjeta(String numero, YearMonth fechaVencimiento, Cliente cliente) {
        this.numero = numero;
        this.fechaVencimiento = fechaVencimiento;
        this.cliente = cliente;
    }

    protected Tarjeta(String numero, String nombreTitular, YearMonth fechaVencimiento, Cliente cliente) {
        this(numero, fechaVencimiento, cliente);
        this.nombreTitular = nombreTitular;
    }

    public UUID getIdTarjeta() {
        return idTarjeta;
    }

    public String getNumero() {
        return numero;
    }

    public YearMonth getFechaVencimiento() {
        return fechaVencimiento;
    }

    public Cliente getCliente() {
        return cliente;
    }

    public String getNombreTitular() { return nombreTitular; }
}

