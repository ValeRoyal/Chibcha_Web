package com.chibchaweb.chibchaweb.model;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "permiso")
public class Permiso {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_permiso", nullable = false, updatable = false)
    private UUID idPermiso;

    @Column(name = "modulo_permitido", nullable = false, length = 80)
    private String moduloPermitido;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_rol", nullable = false)
    private Rol rol;

    protected Permiso() {}

    public Permiso(String moduloPermitido, Rol rol) {
        this.moduloPermitido = moduloPermitido;
        this.rol = rol;
    }

    public UUID getIdPermiso() { return idPermiso; }
    public String getModuloPermitido() { return moduloPermitido; }
}
