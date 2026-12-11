package cl.huertohogar.api.config;

import cl.huertohogar.api.repository.CategoriaRepository;
import cl.huertohogar.api.repository.ProductoRepository;
import cl.huertohogar.api.repository.UsuarioRepository;
import java.math.BigDecimal;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
public class DataInitializer {
    @Bean CommandLineRunner loadInitialData(JdbcTemplate jdbc, UsuarioRepository users, CategoriaRepository categories, ProductoRepository products, PasswordEncoder encoder) {
        return args -> {
            ensureProductColumns(jdbc);
            if (users.findByEmail("admin@huertohogar.cl").isEmpty()) users.save(null,"Administrador","HuertoHogar",null,"admin@huertohogar.cl",encoder.encode("Admin123!"),"ADMIN",null,null,null);
            if (users.findByEmail("vendedor@huertohogar.cl").isEmpty()) users.save(null,"Vendedor","HuertoHogar",null,"vendedor@huertohogar.cl",encoder.encode("Vende123!"),"VENDEDOR",null,null,null);
            if (categories.findAll().isEmpty()) {
                categories.insert("frutas","Frutas"); categories.insert("verduras","Verduras"); categories.insert("despensa","Despensa");
            }
            if (products.findAll().isEmpty()) {
                products.insert("HH-FRU-001","Manzanas Orgánicas","Manzanas rojas crujientes y libres de pesticidas por kilo.",new BigDecimal("2500"),20,5,"https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400",0,"frutas");
                products.insert("HH-VER-002","Tomates Limachinos","Tomates de sabor intenso cultivados localmente por kilo.",new BigDecimal("1800"),3,5,"https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400",0,"verduras");
                products.insert("HH-DES-003","Miel Orgánica Natural","Miel 100% pura de floración nativa, frasco de 500g.",new BigDecimal("5500"),20,5,"https://images.unsplash.com/photo-1613548058193-1cd24c1bebcf?w=400",15,"despensa");
                products.insert("HH-VER-004","Espinaca Fresca","Manojo de espinaca recién cosechada, rica en hierro.",new BigDecimal("1200"),2,5,"https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400",0,"verduras");
                products.insert("HH-FRU-005","Naranjas de Cítrico","Jugosas naranjas de estación por kilo.",new BigDecimal("2200"),12,5,"https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=400",0,"frutas");
                products.insert("HH-DES-006","Aceite de Oliva Extra Virgen","Prensado en frío, botella de cristal de 1 litro.",new BigDecimal("7900"),10,5,"https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400",10,"despensa");
            }
        };
    }

    private void ensureProductColumns(JdbcTemplate jdbc) {
        Integer codeColumn = jdbc.queryForObject("SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'producto' AND COLUMN_NAME = 'codigo'", Integer.class);
        if (codeColumn != null && codeColumn == 0) {
            jdbc.execute("ALTER TABLE producto ADD COLUMN codigo VARCHAR(255) NULL");
            jdbc.update("UPDATE producto SET codigo = CONCAT('HH-', LPAD(id, 6, '0')) WHERE codigo IS NULL OR codigo = ''");
            jdbc.execute("ALTER TABLE producto MODIFY codigo VARCHAR(255) NOT NULL");
            jdbc.execute("ALTER TABLE producto ADD CONSTRAINT uk_producto_codigo UNIQUE (codigo)");
        }
        Integer criticalColumn = jdbc.queryForObject("SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'producto' AND COLUMN_NAME = 'stock_critico'", Integer.class);
        if (criticalColumn != null && criticalColumn == 0) {
            jdbc.execute("ALTER TABLE producto ADD COLUMN stock_critico INT NULL DEFAULT 5");
        }
    }
}
