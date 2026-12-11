package cl.huertohogar.api.repository;

import cl.huertohogar.api.model.Producto;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ProductoRepository {
    private final JdbcTemplate jdbc;
    private static final String SELECT = "SELECT p.id,p.codigo,p.nombre,p.descripcion,p.precio,p.stock,p.stock_critico,p.imagen,p.descuento,p.categoria_id,c.nombre categoria_nombre FROM producto p JOIN categoria c ON c.id=p.categoria_id";
    public ProductoRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }
    public List<Producto> findAll() { return jdbc.query(SELECT + " ORDER BY p.id", this::map); }
    public List<Producto> findAllBasic() { return findAll(); }
    public Optional<Producto> findById(Long id) { return jdbc.query(SELECT + " WHERE p.id=?", this::map, id).stream().findFirst(); }
    public Optional<Producto> findByIdForUpdate(Long id) { return jdbc.query(SELECT + " WHERE p.id=? FOR UPDATE", this::map, id).stream().findFirst(); }
    public boolean existsByCode(String codigo, Long exceptId) {
        Integer count = exceptId == null
            ? jdbc.queryForObject("SELECT COUNT(*) FROM producto WHERE codigo=?", Integer.class, codigo)
            : jdbc.queryForObject("SELECT COUNT(*) FROM producto WHERE codigo=? AND id<>?", Integer.class, codigo, exceptId);
        return count != null && count > 0;
    }
    public Long insert(String codigo, String nombre, String descripcion, BigDecimal precio, Integer stock, Integer stockCritico, String imagen, Integer descuento, String categoriaId) {
        jdbc.update("INSERT INTO producto(codigo,nombre,descripcion,precio,stock,stock_critico,imagen,descuento,categoria_id) VALUES(?,?,?,?,?,?,?,?,?)", codigo, nombre, descripcion, precio, stock, stockCritico, imagen, descuento, categoriaId);
        return jdbc.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
    }
    public void update(Long id, String codigo, String nombre, String descripcion, BigDecimal precio, Integer stock, Integer stockCritico, String imagen, Integer descuento, String categoriaId) {
        jdbc.update("UPDATE producto SET codigo=?,nombre=?,descripcion=?,precio=?,stock=?,stock_critico=?,imagen=?,descuento=?,categoria_id=? WHERE id=?", codigo, nombre, descripcion, precio, stock, stockCritico, imagen, descuento, categoriaId, id);
    }
    public void updateStock(Long id, int newStock) { jdbc.update("UPDATE producto SET stock=? WHERE id=?", newStock, id); }
    public void delete(Long id) { jdbc.update("DELETE FROM producto WHERE id=?", id); }
    private Producto map(java.sql.ResultSet rs, int n) throws java.sql.SQLException {
        return new Producto(rs.getLong("id"), rs.getString("codigo"), rs.getString("nombre"), rs.getString("descripcion"), rs.getBigDecimal("precio"), rs.getInt("stock"), rs.getObject("stock_critico", Integer.class), rs.getString("imagen"), rs.getInt("descuento"), rs.getString("categoria_id"), rs.getString("categoria_nombre"));
    }
}
