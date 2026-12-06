package com.chibchaweb.chibchaweb.patrones.proxy;

import com.chibchaweb.chibchaweb.model.actores.Usuario;

public interface ServicioAutenticacion {
    Usuario autenticar(String correo, String contrasenia);
}
