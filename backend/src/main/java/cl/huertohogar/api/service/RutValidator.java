package cl.huertohogar.api.service;

public final class RutValidator {
    private RutValidator() {}
    public static boolean isValid(String value) {
        if (value == null || !value.matches("[0-9]{6,8}[0-9Kk]")) return false;
        String rut = value.toUpperCase();
        String body = rut.substring(0, rut.length() - 1);
        char provided = rut.charAt(rut.length() - 1);
        int factor = 2;
        int sum = 0;
        for (int index = body.length() - 1; index >= 0; index--) {
            sum += Character.digit(body.charAt(index), 10) * factor;
            factor = factor == 7 ? 2 : factor + 1;
        }
        int remainder = 11 - (sum % 11);
        char expected = remainder == 11 ? '0' : remainder == 10 ? 'K' : (char) ('0' + remainder);
        return provided == expected;
    }
}
