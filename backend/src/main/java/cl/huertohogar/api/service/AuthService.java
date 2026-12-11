package cl.huertohogar.api.service;

import cl.huertohogar.api.ApiException;
import cl.huertohogar.api.dto.AuthDtos.*;
import cl.huertohogar.api.model.Usuario;
import cl.huertohogar.api.repository.UsuarioRepository;
import cl.huertohogar.api.dto.UserDtos.CreateUserRequest;
import cl.huertohogar.api.security.JwtService;
import java.util.Set;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private static final Set<String> ALLOWED_DOMAINS = Set.of("duoc.cl", "profesor.duoc.cl", "gmail.com");
    private final UsuarioRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    public AuthService(UsuarioRepository users, PasswordEncoder encoder, JwtService jwt) { this.users = users; this.encoder = encoder; this.jwt = jwt; }

    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        String rut = request.rut().trim().toUpperCase();
        if (!RutValidator.isValid(rut)) throw ApiException.badRequest("El RUN no es válido");
        if (!isAllowedEmail(email)) throw ApiException.badRequest("Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com");
        if (users.findByEmail(email).isPresent()) throw ApiException.conflict("Ya existe una cuenta con ese correo");
        if (users.findByRut(rut).isPresent()) throw ApiException.conflict("Ya existe una cuenta con ese RUN");
        Long id = users.save(rut, request.nombre().trim(), request.apellidos().trim(), request.fechaNacimiento(), email,
            encoder.encode(request.password()), "CLIENTE", request.direccion().trim(), request.region().trim(), request.comuna().trim());
        Usuario user = users.findById(id).orElseThrow();
        return response(user);
    }

    public UserResponse createUser(CreateUserRequest request) {
        String email = request.email().trim().toLowerCase();
        String rut = request.rut().trim().toUpperCase();
        boolean internalAccount = Set.of("ADMIN", "VENDEDOR").contains(request.rol()) && email.endsWith("@huertohogar.cl");
        if (!RutValidator.isValid(rut)) throw ApiException.badRequest("El RUN no es válido");
        if (!isAllowedEmail(email) && !internalAccount) throw ApiException.badRequest("Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com; las cuentas internas pueden usar @huertohogar.cl");
        if (users.findByEmail(email).isPresent()) throw ApiException.conflict("Ya existe una cuenta con ese correo");
        if (users.findByRut(rut).isPresent()) throw ApiException.conflict("Ya existe una cuenta con ese RUN");
        Long id = users.save(rut, request.nombre().trim(), request.apellidos().trim(), request.fechaNacimiento(), email,
            encoder.encode(request.password()), request.rol(), request.direccion().trim(), request.region().trim(), request.comuna().trim());
        return userResponse(users.findById(id).orElseThrow());
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        Usuario user = users.findByEmail(email).orElseThrow(() -> ApiException.unauthorized("Correo o contraseña incorrectos"));
        boolean systemAccount = email.endsWith("@huertohogar.cl") && Set.of("ADMIN", "VENDEDOR").contains(user.rol());
        if (!isAllowedEmail(email) && !systemAccount) throw ApiException.unauthorized("Correo o contraseña incorrectos");
        if (!encoder.matches(request.password(), user.passwordHash())) throw ApiException.unauthorized("Correo o contraseña incorrectos");
        return response(user);
    }

    public UserResponse current(String email) {
        Usuario user = users.findByEmail(email).orElseThrow(() -> ApiException.notFound("Usuario no encontrado"));
        return userResponse(user);
    }
    public AuthResponse refresh(String email) {
        Usuario user = users.findByEmail(email).orElseThrow(() -> ApiException.unauthorized("La sesión ya no es válida. Inicia sesión nuevamente."));
        return response(user);
    }
    private boolean isAllowedEmail(String email) {
        int at = email.lastIndexOf('@');
        return at > 0 && ALLOWED_DOMAINS.contains(email.substring(at + 1));
    }
    private AuthResponse response(Usuario user) {
        return new AuthResponse(jwt.generate(user.email(), user.rol()), userResponse(user));
    }
    public static UserResponse userResponse(Usuario user) {
        return new UserResponse(user.id(), user.rut(), user.nombre(), user.apellidos(), user.fechaNacimiento(),
            user.email(), user.rol(), user.direccion(), user.region(), user.comuna());
    }
}
