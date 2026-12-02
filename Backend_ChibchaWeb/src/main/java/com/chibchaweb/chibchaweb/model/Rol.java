package com.chibchaweb.chibchaweb.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "rol")
public class Rol {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_rol", nullable = false, updatable = false)
    private UUID idRol;

    @Column(name = "nombre", nullable = false, unique = true, length = 60)
    private String nombre;

    @OneToMany(mappedBy = "rol", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<Permiso> permisos = new ArrayList<>();

    protected Rol() {}

    public Rol(String nombre) { this.nombre = nombre; }

    public void agregarPermiso(String modulo) { permisos.add(new Permiso(modulo, this)); }
    public boolean permite(String modulo) {
        return permisos.stream().anyMatch(permiso -> permiso.getModuloPermitido().equals(modulo));
    }
    public UUID getIdRol() { return idRol; }
    public String getNombre() { return nombre; }
    public List<Permiso> getPermisos() { return List.copyOf(permisos); }
}
