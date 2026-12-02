package com.chibchaweb.chibchaweb.model.actores;


import com.chibchaweb.chibchaweb.model.enums.EstadoUsuario;
import com.chibchaweb.chibchaweb.model.Rol;
import jakarta.persistence.*;

@Entity
@Table(name = "analista_distribuidores")
public class AnalistaDistribuidores extends Usuario {

    protected AnalistaDistribuidores() {
    }

    public AnalistaDistribuidores(String nombre, String apellidos, String identificacion,
                                  String correo, String contrasenia, Integer pais, String ciudad,
                                  String direccionResidencia, String telefono, Rol rol) {
        super(nombre, apellidos, identificacion, correo, contrasenia, pais, ciudad,
                direccionResidencia, telefono, rol,
                EstadoUsuario.ACTIVO);
    }
}
