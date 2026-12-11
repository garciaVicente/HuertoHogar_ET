package cl.huertohogar.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public final class AuthDtos {
    private AuthDtos() {}
    public record RegisterRequest(
        @NotBlank @Pattern(regexp = "^[0-9]{6,8}[0-9Kk]$", message = "El RUN debe tener entre 7 y 9 caracteres, sin puntos ni guion") String rut,
        @NotBlank @Size(max = 50) @Pattern(regexp = "^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$", message = "El nombre solo puede contener letras, espacios o guiones") String nombre,
        @NotBlank @Size(max = 100) @Pattern(regexp = "^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$", message = "Los apellidos solo pueden contener letras, espacios o guiones") String apellidos,
        @NotBlank @Email @Size(max = 100) String email,
        LocalDate fechaNacimiento,
        @NotBlank @Size(min = 4, max = 10) String password,
        @NotBlank @Size(max = 300) String direccion,
        @NotBlank @Size(max = 80) String region,
        @NotBlank @Size(max = 80) String comuna
    ) {}
    public record LoginRequest(@NotBlank @Email @Size(max = 100) String email, @NotBlank @Size(min = 4, max = 10) String password) {}
    public record UserResponse(Long id, String rut, String nombre, String apellidos, LocalDate fechaNacimiento,
                               String email, String rol, String direccion, String region, String comuna) {}
    public record AuthResponse(String token, UserResponse usuario) {}
}
