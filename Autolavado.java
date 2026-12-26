import java.util.Locale;
import java.util.Scanner;

public class Autolavado {
    private static final int CAPACIDAD = 20;
    private static final String[] placas = new String[CAPACIDAD];
    private static final double[] preciosService = new double[CAPACIDAD];
    private static final Scanner teclado = new Scanner(System.in);
    private static int cantidadRegistrada = 0;

    public static void main(String[] args) {
        System.out.println("Registro del autolavado");

        while (cantidadRegistrada < CAPACIDAD) {
            String placa = leerTexto("Ingrese la placa del vehículo "
                    + (cantidadRegistrada + 1) + ": ");
            double precio = leerPrecio("Ingrese el precio del servicio: ");

            placas[cantidadRegistrada] = placa;
            preciosService[cantidadRegistrada] = precio;
            cantidadRegistrada++;

            System.out.println("Registro guardado correctamente.");
        }

        mostrarRegistros();
    }

    private static String leerTexto(String mensaje) {
        while (true) {
            System.out.print(mensaje);
            String texto = teclado.nextLine().trim();

            if (!texto.isEmpty()) {
                return texto;
            }

            System.out.println("La placa no puede estar vacía.");
        }
    }

    private static double leerPrecio(String mensaje) {
        while (true) {
            System.out.print(mensaje);

            try {
                double precio = Double.parseDouble(teclado.nextLine().trim());

                if (Double.isFinite(precio) && precio >= 0) {
                    return precio;
                }

                System.out.println("El precio debe ser cero o mayor.");
            } catch (NumberFormatException error) {
                System.out.println("Escribe un precio válido, por ejemplo 18.50.");
            }
        }
    }

    private static void mostrarRegistros() {
        System.out.println();
        System.out.println("Vehículos registrados:");

        for (int i = 0; i < cantidadRegistrada; i++) {
            System.out.println((i + 1) + ". Placa: " + placas[i]
                    + " - Precio: $" + String.format(Locale.US, "%.2f", preciosService[i]));
        }
    }
}
