package com.chibchaweb.chibchaweb.model.actores;

import com.chibchaweb.chibchaweb.model.Dominio;
import com.chibchaweb.chibchaweb.model.Recibo;
import com.chibchaweb.chibchaweb.model.Tarjeta;
import com.chibchaweb.chibchaweb.model.Ticket;
import com.chibchaweb.chibchaweb.model.Rol;

import com.chibchaweb.chibchaweb.model.enums.EstadoUsuario;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "cliente")
public class Cliente extends Usuario {

    @OneToMany(mappedBy = "cliente")
    private List<Dominio> dominios = new ArrayList<>();

    @OneToMany(mappedBy = "cliente")
    private List<Recibo> recibos = new ArrayList<>();

    @OneToMany(mappedBy = "cliente")
    private List<Tarjeta> tarjetas = new ArrayList<>();

    @OneToMany(mappedBy = "cliente")
    private List<Ticket> tickets = new ArrayList<>();

    protected Cliente() {
    }

    public Cliente(String nombre, String apellidos, String identificacion, String correo,
                   String contrasenia, Integer pais, String ciudad,
                   String direccionResidencia, String telefono, Rol rol) {
        super(nombre, apellidos, identificacion, correo, contrasenia, pais, ciudad,
                direccionResidencia, telefono, rol, EstadoUsuario.ACTIVO);
    }
}
