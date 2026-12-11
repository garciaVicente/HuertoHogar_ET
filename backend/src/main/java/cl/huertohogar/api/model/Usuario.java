package cl.huertohogar.api.model;

import java.time.LocalDate;

public record Usuario(Long id, String rut, String nombre, String apellidos, LocalDate fechaNacimiento,
                      String email, String passwordHash, String rol, String direccion, String region, String comuna) {}
