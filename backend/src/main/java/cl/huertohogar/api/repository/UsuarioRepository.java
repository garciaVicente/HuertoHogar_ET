package cl.huertohogar.api.repository;

import cl.huertohogar.api.model.Usuario;
import java.sql.Date;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class UsuarioRepository {
    private final JdbcTemplate jdbc;
    public UsuarioRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }
    private Usuario map(java.sql.ResultSet rs, int n) throws java.sql.SQLException {
        Date birth = rs.getDate("fecha_nacimiento");
        return new Usuario(rs.getLong("id"), rs.getString("rut"), rs.getString("nombre"), rs.getString("apellidos"),
            birth == null ? null : birth.toLocalDate(), rs.getString("email"), rs.getString("password_hash"),
            rs.getString("rol"), rs.getString("direccion"), rs.getString("region"), rs.getString("comuna"));
    }
    public Optional<Usuario> findByEmail(String email) {
        return jdbc.query("SELECT * FROM usuario WHERE email = ?", this::map, email).stream().findFirst();
    }
    public Optional<Usuario> findById(Long id) {
        return jdbc.query("SELECT * FROM usuario WHERE id = ?", this::map, id).stream().findFirst();
    }
    public Optional<Usuario> findByRut(String rut) {
        return jdbc.query("SELECT * FROM usuario WHERE rut = ?", this::map, rut).stream().findFirst();
    }
    public List<Usuario> findAll() { return jdbc.query("SELECT * FROM usuario ORDER BY id", this::map); }
    public Long save(String rut, String nombre, String apellidos, java.time.LocalDate birthDate, String email,
                     String passwordHash, String rol, String direccion, String region, String comuna) {
        jdbc.update("INSERT INTO usuario(rut,nombre,apellidos,fecha_nacimiento,email,password_hash,rol,direccion,region,comuna) VALUES(?,?,?,?,?,?,?,?,?,?)",
            rut, nombre, apellidos, birthDate == null ? null : Date.valueOf(birthDate), email, passwordHash, rol, direccion, region, comuna);
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, email);
    }
    public void updateRole(Long id, String rol) { jdbc.update("UPDATE usuario SET rol=? WHERE id=?", rol, id); }
    public void delete(Long id) { jdbc.update("DELETE FROM usuario WHERE id=?", id); }
}
