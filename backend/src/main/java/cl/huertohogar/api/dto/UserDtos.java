package cl.huertohogar.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public final class UserDtos {
    private UserDtos() {}
    public record CreateUserRequest(
        @NotBlank @Pattern(regexp = "^[0-9]{6,8}[0-9Kk]$") String rut,
        @NotBlank @Size(max = 50) @Pattern(regexp = "^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$") String nombre,
        @NotBlank @Size(max = 100) @Pattern(regexp = "^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$") String apellidos,
        @NotBlank @Email @Size(max = 100) String email,
        LocalDate fechaNacimiento,
        @NotBlank @Size(min = 4, max = 10) String password,
        @NotBlank @Size(max = 300) String direccion,
        @NotBlank @Size(max = 80) String region,
        @NotBlank @Size(max = 80) String comuna,
        @NotBlank @Pattern(regexp = "ADMIN|VENDEDOR|CLIENTE") String rol
    ) {}
    public record UpdateRoleRequest(@NotBlank @Pattern(regexp = "ADMIN|VENDEDOR|CLIENTE") String rol) {}
}
