package com.chibchaweb.chibchaweb.access;

import com.chibchaweb.chibchaweb.model.actores.Usuario;

public interface ServicioAutenticacion {
    Usuario autenticar(String correo, String contrasenia);
}
