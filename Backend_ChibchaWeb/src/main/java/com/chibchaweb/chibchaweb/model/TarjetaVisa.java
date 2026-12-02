package com.chibchaweb.chibchaweb.model;


import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import com.chibchaweb.chibchaweb.model.actores.Cliente;
import java.time.YearMonth;

@Entity
@Table(name = "tarjeta_visa")
public class TarjetaVisa extends Tarjeta {

    protected TarjetaVisa() {
    }

    public TarjetaVisa(String numero, YearMonth fechaVencimiento, Cliente cliente) {
        super(numero, fechaVencimiento, cliente);
    }
    public TarjetaVisa(String numero, String titular, YearMonth fechaVencimiento, Cliente cliente) {
        super(numero, titular, fechaVencimiento, cliente);
    }
}
