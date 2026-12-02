package com.chibchaweb.chibchaweb.model.actores;


import com.chibchaweb.chibchaweb.model.enums.CategoriaDistribuidor;
import com.chibchaweb.chibchaweb.model.Rol;
import com.chibchaweb.chibchaweb.model.enums.EstadoUsuario;
import jakarta.persistence.*;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "distribuidor")
public class Distribuidor extends Usuario {

    @Setter
    @Column(name = "cantidad_dominios_administrados")
    private Integer cantidadDominiosAdministrados;

    @Enumerated(EnumType.STRING)
    @Column(name = "categoria", nullable = false)
    private CategoriaDistribuidor categoria;

    protected Distribuidor() {
    }

    public Distribuidor(String nombre, String apellidos, String identificacion,
                        String correo, String contrasenia, Integer pais, String ciudad,
                        String direccionResidencia, String telefono, Rol rol) {
        super(nombre, apellidos, identificacion, correo, contrasenia, pais, ciudad,
                direccionResidencia, telefono, rol, EstadoUsuario.ACTIVO);
        this.cantidadDominiosAdministrados = 0;
        this.categoria = CategoriaDistribuidor.BASICO;
    }

    public Integer getCantidadDominiosAdministrados() {
        return cantidadDominiosAdministrados;
    }

    public CategoriaDistribuidor getCategoria() {
        return categoria;
    }

    public void actualizarCategoria() {
        int dominios = cantidadDominiosAdministrados == null ? 0 : cantidadDominiosAdministrados;
        this.categoria = dominios <= 100 ? CategoriaDistribuidor.BASICO : CategoriaDistribuidor.PREMIUM;
    }

    @PrePersist
    @PreUpdate
    private void sincronizarCategoriaConCantidad() {
        actualizarCategoria();
    }

    public BigDecimal consultarComision() {
        return categoria == null ? CategoriaDistribuidor.BASICO.obtenerPorcentajeComision()
                : categoria.obtenerPorcentajeComision();
    }

    public BigDecimal calcularComision(BigDecimal montoCobrado) {
        if (montoCobrado == null || montoCobrado.signum() < 0) {
            throw new IllegalArgumentException("El monto cobrado debe ser positivo o cero.");
        }
        return montoCobrado.multiply(consultarComision());
    }
}

