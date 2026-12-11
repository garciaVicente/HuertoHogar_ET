package cl.huertohogar.api;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import cl.huertohogar.api.dto.CatalogDtos.ProductoRequest;
import cl.huertohogar.api.dto.AuthDtos.RegisterRequest;
import cl.huertohogar.api.dto.OrderDtos.ItemRequest;
import cl.huertohogar.api.service.RutValidator;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class ValidationRulesTest {
    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test void productNameCanContainNumbersAndPunctuation() {
        var invalid = new ProductoRequest("", "", "", new BigDecimal("0"), 20, 5, "", 0, "frutas");
        var valid = new ProductoRequest("HH-FRU-123", "Manzanas 2x1", "", new BigDecimal("0.50"), 20, 5, "", 0, "frutas");
        assertFalse(validator.validate(invalid).isEmpty());
        assertTrue(validator.validate(valid).isEmpty());
    }

    @Test void stockMustBeZeroOrGreaterAndInteger() {
        var negative = new ProductoRequest("HH-FRU-001", "Manzanas", "", new BigDecimal("2500"), -1, 5, "", 0, "frutas");
        var valid = new ProductoRequest("HH-FRU-001", "Manzanas", "", new BigDecimal("2500"), 20, 5, "", 0, "frutas");
        assertFalse(validator.validate(negative).isEmpty());
        assertTrue(validator.validate(valid).isEmpty());
    }

    @Test void registrationRequiresValidRunAndCompleteCustomerDetails() {
        var invalid = new RegisterRequest("19011022K", "123", "", "wrong@yahoo.com", null, "abc", "", "", "");
        var valid = new RegisterRequest("111111111", "María", "Soto", "maria.soto@gmail.com", null, "Clave123", "Av. Central 123", "Región Metropolitana de Santiago", "Santiago");
        assertFalse(validator.validate(invalid).isEmpty());
        assertTrue(RutValidator.isValid("111111111"));
        assertFalse(RutValidator.isValid("19011022K"));
        assertTrue(validator.validate(valid).isEmpty());
    }

    @Test void cartQuantityCannotExceedTwenty() {
        assertTrue(validator.validate(new ItemRequest(1L, 20)).isEmpty());
        assertFalse(validator.validate(new ItemRequest(1L, 21)).isEmpty());
    }
}
