package com.chibchaweb.chibchaweb.repository;

import com.chibchaweb.chibchaweb.model.actores.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface UsuarioRepository extends JpaRepository<Usuario, UUID> {
    Optional<Usuario> findByCorreoIgnoreCase(String correo);
    Optional<Usuario> findByIdentificacion(String identificacion);
    boolean existsByCorreoIgnoreCase(String correo);
    boolean existsByIdentificacion(String identificacion);

    java.util.List<Usuario> findAllByOrderByFechaRegistroDesc();

    @Query("select u from Usuario u where lower(u.nombre) like lower(concat('%', :termino, '%')) "
            + "or lower(u.apellidos) like lower(concat('%', :termino, '%')) "
            + "or lower(u.correo) like lower(concat('%', :termino, '%')) "
            + "or lower(u.identificacion) like lower(concat('%', :termino, '%')) "
            + "or lower(coalesce(u.telefono, '')) like lower(concat('%', :termino, '%')) "
            + "order by u.fechaRegistro desc")
    java.util.List<Usuario> buscar(@Param("termino") String termino);
}
