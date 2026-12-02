package com.chibchaweb.chibchaweb.model;


import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import com.chibchaweb.chibchaweb.model.actores.Cliente;
import java.time.YearMonth;

@Entity
@Table(name = "tarjeta_mastercard")
public class TarjetaMastercard extends Tarjeta {

    protected TarjetaMastercard() {
    }

    public TarjetaMastercard(String numero, YearMonth fechaVencimiento, Cliente cliente) {
        super(numero, fechaVencimiento, cliente);
    }
    public TarjetaMastercard(String numero, String titular, YearMonth fechaVencimiento, Cliente cliente) {
        super(numero, titular, fechaVencimiento, cliente);
    }
}

