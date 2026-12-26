// ============================================================================
// PROGRAMA: INVENTARIO DE UNA TIENDA
// ----------------------------------------------------------------------------
// ¿Qué hace? Es una "libretita digital" que funciona escribiendo en la pantalla
// de texto (la "consola"). Permite:
//   1. Agregar productos (nombre, precio y cuántas piezas hay).
//   2. Ver la lista de productos.
//   3. Buscar un producto por su nombre.
//   4. Vender piezas (se descuentan de la existencia).
//   5. Ver un reporte (valor total del inventario y producto más caro).
//
// IMPORTANTE: los datos viven solo en la memoria de la computadora. Si cierras
// el programa, se pierden todos los productos.
//
// CÓMO LEER ESTE ARCHIVO:
//   - Todo lo que empieza con // es un COMENTARIO: es una nota para humanos y
//     la computadora lo ignora por completo.
//   - Las llaves { } marcan dónde empieza y dónde termina un bloque de código.
//   - Cada instrucción termina con punto y coma ;  (como el punto en una oración).
// ============================================================================


// "import" significa: "tráeme una herramienta que ya existe en Java".
// Java trae miles de herramientas listas, pero hay que pedirlas antes de usarlas.

// Locale: sirve para decidir el estilo regional de los números
// (por ejemplo, si los decimales se escriben con punto o con coma).
import java.util.Locale;

// Scanner: es la herramienta que LEE lo que el usuario escribe con el teclado.
import java.util.Scanner;


// Todo programa en Java vive dentro de una "clase": una caja grande que
// contiene todo el programa. Esta clase se llama InventarioTienda.
//   public = cualquiera puede usarla.
public class InventarioTienda {

    // ------------------------------------------------------------------------
    // DATOS QUE GUARDA EL PROGRAMA
    // ------------------------------------------------------------------------
    // Palabras que verás mucho en las siguientes líneas:
    //   private = solo se puede usar dentro de esta clase (es "privado").
    //   static  = pertenece al programa en general (no hace falta crear copias).
    //   final   = el valor NO puede cambiar una vez definido (es una constante).

    // CAPACIDAD es una CONSTANTE: un valor fijo que no cambia nunca.
    // "int" significa "número entero" (sin decimales). Aquí vale 30.
    // Se escribe en MAYÚSCULAS por costumbre, para que se note que es fija.
    // Define el límite de productos que caben en cada arreglo.
    private static final int CAPACIDAD = 30;

    // Un ARREGLO es una fila de "cajitas" numeradas, todas del mismo tipo.
    // IMPORTANTE: las cajitas se numeran desde 0, no desde 1.
    // Con CAPACIDAD = 30, hay cajitas numeradas del 0 al 29.
    //
    // Estos arreglos son PARALELOS: la cajita número 0 de los tres arreglos
    // describe al MISMO producto, la número 1 describe a otro, y así sucesivamente.
    // Ejemplo: nombres[0] = "Lápiz", precios[0] = 5.50, existencias[0] = 20
    //          significa: "el Lápiz cuesta $5.50 y hay 20 piezas".

    // String = texto. Aquí se guardan los nombres de los productos.
    // "new String[CAPACIDAD]" significa "crea una fila de 30 cajitas para textos".
    private static final String[] nombres = new String[CAPACIDAD];

    // double = número CON decimales (por ejemplo 18.50). Aquí van los precios.
    private static final double[] precios = new double[CAPACIDAD];

    // int = número entero. Aquí van cuántas piezas hay de cada producto.
    private static final int[] existencias = new int[CAPACIDAD];

    // NOTA: este arreglo "edad" se creó pero el programa NO lo usa en ningún
    // lugar. Puedes borrarlo sin que nada cambie.
    private static final int[] edad = new int [CAPACIDAD];

    // Esta es una variable (una cajita cuyo valor SÍ puede cambiar).
    // Cuenta cuántos productos hay registrados realmente. Empieza en 0.
    // Sirve para saber cuántas cajitas de los arreglos ya están ocupadas.
    // Ejemplo: si vale 3, los productos están en las posiciones 0, 1 y 2.
    private static int cantidadProductos = 0;

    // Creamos un Scanner (el "oído" del programa) que escucha el teclado.
    // System.in significa "lo que llega desde el teclado".
    // Scanner lee cada respuesta completa, incluso si contiene espacios.
    private static final Scanner entrada = new Scanner(System.in);


    // ------------------------------------------------------------------------
    // MÉTODO main: EL PUNTO DE ARRANQUE
    // ------------------------------------------------------------------------
    // Un MÉTODO es una "mini-receta" con nombre: un grupo de instrucciones que
    // se pueden usar cuando se necesiten.
    // "main" es especial: es la primera receta que Java ejecuta al iniciar.
    // "void" significa que esta receta no devuelve ningún resultado.
    public static void main(String[] args) {

        // boolean = una variable que solo puede valer true (verdadero) o false (falso).
        // menuActivo indica si el menú está "encendido" o "apagado".
        // Empieza en false: el menú aún no se ha mostrado.
        // El programa conserva los productos mientras este proceso siga abierto.
        boolean menuActivo = false;

        // System.out.println escribe un texto en la pantalla y salta de línea.
        // Las comillas \" dentro del texto sirven para mostrar comillas de verdad.
        System.out.println("Inventario de la tienda");
        System.out.println("Escribe \"hola\" o \"menu\" para comenzar.");

        // CICLO "while": repite el bloque mientras la condición sea verdadera.
        // Aquí la condición es siempre "true", así que se repite SIN FIN.
        // Esto mantiene el programa disponible hasta que se cierre la ventana.
        while (true) {

            // CONDICIÓN "if": "si pasa esto, haz aquello".
            // El signo ! significa "NO". Entonces: "si el menú NO está activo...".
            // Después de salir, solo "hola" vuelve a activar el menú.
            if (!menuActivo) {

                // Mostramos "> " y esperamos a que el usuario escriba algo.
                // Lo que escriba se guarda en la variable "mensaje".
                String mensaje = leerEntrada("> ");

                // equalsIgnoreCase compara dos textos SIN importar mayúsculas o
                // minúsculas ("HOLA", "Hola" y "hola" cuentan igual).
                // El símbolo || significa "O": basta con que una de las dos
                // condiciones sea verdadera.
                if (mensaje.equalsIgnoreCase("hola") || mensaje.equalsIgnoreCase("menu")) {
                    menuActivo = true;   // El signo = GUARDA un valor en la variable.
                    mostrarMenu();       // Llamamos a la receta que dibuja el menú.
                } else {
                    // "else" significa "si no": se ejecuta cuando la condición falló.
                    System.out.println("Escribe \"hola\" o \"menu\" para ver las opciones.");
                }

                // "continue" = "salta al inicio del ciclo y empieza otra vuelta",
                // sin ejecutar lo que queda abajo.
                continue;
            }

            // Si llegamos aquí, el menú SÍ está activo.
            // Lee la opción elegida y la dirige a la operación correspondiente.
            String opcion = leerEntrada("Elige una opción (1-6): ");

            // Cadena de condiciones: se revisan en orden, de arriba hacia abajo,
            // y solo se ejecuta la PRIMERA que sea verdadera.
            // equals compara textos (aquí sí importa que sean exactamente iguales).
            if (opcion.equals("1")) {
                agregarProducto();
            } else if (opcion.equals("2")) {
                mostrarInventario();
            } else if (opcion.equals("3")) {
                buscarProducto();
            } else if (opcion.equals("4")) {
                venderProducto();
            } else if (opcion.equals("5")) {
                mostrarReporte();
            } else if (opcion.equals("6")) {
                // Desactiva el menú; el ciclo seguirá esperando que escriban "hola".
                // Ojo: el programa NO se cierra, solo "apaga" el menú.
                System.out.println("Hasta luego. Escribe \"hola\" cuando quieras volver.");
                menuActivo = false;
            } else if (opcion.equalsIgnoreCase("cancelar")) {
                // En el menú no hay una operación que cancelar.
                System.out.println("Estás en el menú principal.");
                mostrarMenu();
            } else {
                // Si no fue ninguna de las anteriores, la opción es inválida.
                // Una opción inválida no termina el programa ni modifica el inventario.
                System.out.println("Opción no válida. Escribe un número del 1 al 6.");
                mostrarMenu();
            }
        }
    }


    // ------------------------------------------------------------------------
    // MÉTODO: mostrarMenu
    // ------------------------------------------------------------------------
    // Solo escribe en pantalla las opciones disponibles.
    private static void mostrarMenu() {
        // Presenta las opciones disponibles en consola.
        System.out.println();   // Sin texto: imprime una línea en blanco.
        System.out.println("MENÚ");
        System.out.println("1. Agregar producto");
        System.out.println("2. Mostrar inventario");
        System.out.println("3. Buscar producto");
        System.out.println("4. Vender");
        System.out.println("5. Reporte");
        System.out.println("6. Salir");
        System.out.println("Puedes escribir \"cancelar\" durante una operación para volver al menú.");
    }


    // ------------------------------------------------------------------------
    // MÉTODO: agregarProducto  (opción 1 del menú)
    // ------------------------------------------------------------------------
    // Pide nombre, precio y existencia, y los guarda en los arreglos.
    private static void agregarProducto() {

        // Si ya hay 30 productos, no queda espacio. Intentar guardar un
        // producto número 31 haría que el programa fallara.
        // "==" compara si dos valores son iguales (ojo: un solo "=" GUARDA, dos "==" COMPARAN).
        // No permite escribir fuera de los límites de los arreglos.
        if (cantidadProductos == CAPACIDAD) {
            System.out.println("El inventario está lleno; ya no caben más productos.");
            return;   // "return" = sale de este método de inmediato.
        }

        System.out.println("Agregar producto. Escribe \"cancelar\" para volver al menú.");

        // Pedimos el nombre. Si el usuario cancela, el método leerNombre
        // devuelve "null", que significa "nada / sin valor".
        // Lee el nombre; null significa que el usuario canceló.
        String nombre = leerNombre("Nombre del producto: ");
        if (nombre == null) {
            return;   // Cancelado: salimos sin guardar nada.
        }

        // Double (con D mayúscula) es un "double" que además puede valer null,
        // por eso sirve para indicar "el usuario canceló".
        // Repite la pregunta hasta obtener un precio numérico mayor que cero.
        Double precio = leerPrecioPositivo("Precio (mayor que 0): ");
        if (precio == null) {
            return;
        }

        // Integer es lo mismo pero para números enteros. El 0 es el mínimo
        // permitido (puede registrarse un producto con cero piezas).
        // Repite la pregunta hasta obtener una existencia entera no negativa.
        Integer existencia = leerEnteroMinimo("Existencia (0 o más): ", 0);
        if (existencia == null) {
            return;
        }

        // Guardamos los tres datos en la MISMA posición de sus arreglos.
        // cantidadProductos indica la primera cajita libre.
        // Ejemplo: si ya hay 2 productos (posiciones 0 y 1), vale 2 y el
        // nuevo producto se guarda en la posición 2.
        // Los corchetes [ ] sirven para elegir una cajita del arreglo.
        nombres[cantidadProductos] = nombre;
        precios[cantidadProductos] = precio;
        existencias[cantidadProductos] = existencia;

        // ++ significa "suma 1". Ahora hay un producto más registrado.
        // Avanza el contador solo después de guardar un producto válido.
        cantidadProductos++;

        System.out.println("Producto agregado correctamente.");
    }


    // ------------------------------------------------------------------------
    // MÉTODO: mostrarInventario  (opción 2 del menú)
    // ------------------------------------------------------------------------
    // Muestra la lista numerada de todos los productos.
    private static void mostrarInventario() {

        // Si el contador está en cero, no hay nada que mostrar.
        // Un contador en cero significa que todavía no se ha agregado ningún producto.
        if (cantidadProductos == 0) {
            System.out.println("El inventario está vacío.");
            return;
        }

        System.out.println("INVENTARIO");

        // CICLO "for": repite instrucciones un número definido de veces.
        // Tiene tres partes dentro del paréntesis:
        //   int i = 0              -> empieza con i en 0
        //   i < cantidadProductos  -> repite mientras i sea MENOR que la cantidad
        //   i++                    -> en cada vuelta, suma 1 a i
        // Así "i" recorre 0, 1, 2... una posición por cada producto registrado.
        // Recorre únicamente las posiciones que contienen productos registrados.
        for (int i = 0; i < cantidadProductos; i++) {

            // El signo + entre textos los PEGA uno tras otro.
            // (i + 1) se usa porque las posiciones empiezan en 0, pero a las
            // personas nos gusta ver la lista empezando en 1.
            System.out.println(
                    (i + 1) + ". " + nombres[i]
                            + " | Precio: $" + formatearPrecio(precios[i])
                            + " | Existencia: " + existencias[i]
            );
        }
    }


    // ------------------------------------------------------------------------
    // MÉTODO: buscarProducto  (opción 3 del menú)
    // ------------------------------------------------------------------------
    // Pide un nombre y muestra los datos del producto si existe.
    private static void buscarProducto() {
        // Solicita el nombre y vuelve al menú si el usuario cancela.
        System.out.println("Buscar producto. Escribe \"cancelar\" para volver al menú.");
        String nombre = leerNombre("Nombre que deseas buscar: ");
        if (nombre == null) {
            return;
        }

        // buscarIndice recorre los nombres y devuelve la posición si hay coincidencia.
        // Si no encuentra nada, devuelve -1 (un número que ninguna posición real puede tener).
        int indice = buscarIndice(nombre);

        if (indice == -1) {
            System.out.println("Ese producto no está registrado.");
        } else {
            // Con la posición encontrada, leemos los tres arreglos paralelos
            // para mostrar todos los datos de ese producto.
            System.out.println("Producto: " + nombres[indice]);
            System.out.println("Precio: $" + formatearPrecio(precios[indice]));
            System.out.println("Existencia: " + existencias[indice]);
        }
    }


    // ------------------------------------------------------------------------
    // MÉTODO: venderProducto  (opción 4 del menú)
    // ------------------------------------------------------------------------
    // Descuenta piezas de un producto, sin permitir vender más de las que hay.
    private static void venderProducto() {
        // Primero identifica el producto que se quiere vender.
        System.out.println("Vender. Escribe \"cancelar\" para volver al menú.");
        String nombre = leerNombre("Nombre del producto: ");
        if (nombre == null) {
            return;
        }

        // Busca el producto antes de pedir la cantidad.
        int indice = buscarIndice(nombre);
        if (indice == -1) {
            System.out.println("Ese producto no está registrado.");
            return;
        }

        // Una venta debe ser de al menos una pieza (el mínimo aquí es 1).
        Integer cantidad = leerEnteroMinimo("¿Cuántas piezas deseas vender? ", 1);
        if (cantidad == null) {
            return;
        }

        // Comprueba existencias antes de descontar para evitar valores negativos.
        // ">" significa "mayor que".
        if (cantidad > existencias[indice]) {
            System.out.println("No se realizó la venta; solo quedan "
                    + existencias[indice] + " piezas.");
            return;
        }

        // Actualiza la existencia del producto en la posición encontrada.
        // "-=" significa "réstale a la variable esta cantidad".
        // Es lo mismo que: existencias[indice] = existencias[indice] - cantidad;
        existencias[indice] -= cantidad;
        System.out.println("Venta realizada. Quedan " + existencias[indice] + " piezas de "
                + nombres[indice] + ".");
    }


    // ------------------------------------------------------------------------
    // MÉTODO: mostrarReporte  (opción 5 del menú)
    // ------------------------------------------------------------------------
    // Calcula el valor total del inventario y busca el producto más caro.
    private static void mostrarReporte() {
        // No existe un producto más caro si el inventario está vacío.
        if (cantidadProductos == 0) {
            System.out.println("El inventario está vacío.");
            System.out.println("Valor total del inventario: $0.00");
            return;
        }

        // valorTotal es una "alcancía" donde iremos sumando dinero. Empieza en 0.
        // Acumula el valor de cada producto: precio por número de piezas disponibles.
        double valorTotal = 0.0;

        // Guardamos la POSICIÓN del producto más caro encontrado hasta ahora.
        // Empezamos suponiendo que el primero (posición 0) es el más caro.
        int indiceMasCaro = 0;

        // Recorre todos los productos para sumar su valor y localizar el precio mayor.
        for (int i = 0; i < cantidadProductos; i++) {

            // "+=" significa "súmale a la variable esta cantidad".
            // El valor de un producto es: precio × piezas disponibles.
            // Ejemplo: 3 piezas de $10 valen $30. El * significa multiplicar.
            valorTotal += precios[i] * existencias[i];

            // Si este producto es más caro que el "campeón" actual, lo
            // reemplaza como el nuevo más caro.
            if (precios[i] > precios[indiceMasCaro]) {
                indiceMasCaro = i;
            }
        }

        // Muestra el total monetario y el producto con el precio unitario más alto.
        System.out.println("Valor total del inventario: $" + formatearPrecio(valorTotal));
        System.out.println("Producto más caro: " + nombres[indiceMasCaro]
                + " ($" + formatearPrecio(precios[indiceMasCaro]) + ")");
    }


    // ------------------------------------------------------------------------
    // MÉTODO: buscarIndice  (herramienta interna)
    // ------------------------------------------------------------------------
    // Recibe un nombre y devuelve la POSICIÓN donde está ese producto,
    // o -1 si no existe. A diferencia de los métodos anteriores, este SÍ
    // devuelve un resultado: por eso dice "int" en lugar de "void".
    private static int buscarIndice(String nombreBuscado) {
        // Compara sin distinguir mayúsculas y minúsculas.
        for (int i = 0; i < cantidadProductos; i++) {

            // trim() quita los espacios sobrantes al inicio y al final del texto.
            if (nombres[i].equalsIgnoreCase(nombreBuscado.trim())) {
                return i;   // ¡Lo encontramos! Devolvemos su posición y terminamos.
            }
        }

        // Si el ciclo termina sin encontrar nada, devolvemos -1.
        // -1 indica que no se encontró el producto.
        return -1;
    }


    // ------------------------------------------------------------------------
    // MÉTODO: leerNombre  (herramienta interna)
    // ------------------------------------------------------------------------
    // Pregunta un nombre y NO acepta que quede vacío.
    // Devuelve el nombre escrito, o null si el usuario escribió "cancelar".
    private static String leerNombre(String mensaje) {
        // Sigue preguntando si el nombre está vacío; cancelar detiene la operación.
        while (true) {
            String nombre = leerEntrada(mensaje);

            if (nombre.equalsIgnoreCase("cancelar")) {
                System.out.println("Operación cancelada.");
                return null;
            }

            // isEmpty() es verdadero si el texto no tiene ningún carácter.
            // "!" significa NO: entonces "si el nombre NO está vacío...".
            if (!nombre.isEmpty()) {
                return nombre;   // Nombre válido: lo devolvemos y salimos del ciclo.
            }

            // Si llegó aquí, estaba vacío; el ciclo vuelve a preguntar.
            System.out.println("El nombre no puede estar vacío.");
        }
    }


    // ------------------------------------------------------------------------
    // MÉTODO: leerPrecioPositivo  (herramienta interna)
    // ------------------------------------------------------------------------
    // Pregunta un precio y repite la pregunta hasta que sea un número mayor que 0.
    private static Double leerPrecioPositivo(String mensaje) {
        // Valida tanto que la respuesta sea un número como que sea mayor que cero.
        while (true) {
            String respuesta = leerEntrada(mensaje);

            if (respuesta.equalsIgnoreCase("cancelar")) {
                System.out.println("Operación cancelada.");
                return null;
            }

            // "try / catch" significa "intenta esto; si sale mal, haz esto otro".
            // Aquí evita que el programa se caiga si el usuario escribe letras
            // en vez de un número.
            try {
                // Double.parseDouble convierte un texto como "18.50" en el
                // número 18.5. Si el texto no es un número, ocurre un error
                // (NumberFormatException) y se salta al bloque "catch".
                double precio = Double.parseDouble(respuesta);

                // Double.isFinite descarta valores raros como "Infinity" o "NaN".
                // "&&" significa "Y": deben cumplirse las dos condiciones.
                if (Double.isFinite(precio) && precio > 0) {
                    return precio;
                }

                System.out.println("El precio debe ser un número mayor que 0.");
            } catch (NumberFormatException error) {
                // Se ejecuta SOLO si lo escrito no era un número.
                // Informa el formato esperado y vuelve a pedir el precio.
                System.out.println("Escribe un precio válido, por ejemplo 18.50.");
            }
        }
    }


    // ------------------------------------------------------------------------
    // MÉTODO: leerEnteroMinimo  (herramienta interna)
    // ------------------------------------------------------------------------
    // Pregunta un número entero y repite hasta que no sea menor que "minimo".
    // Recibe dos datos: el mensaje a mostrar y el valor mínimo permitido.
    private static Integer leerEnteroMinimo(String mensaje, int minimo) {
        // Valida que la respuesta sea entera y no sea menor que el mínimo requerido.
        while (true) {
            String respuesta = leerEntrada(mensaje);

            if (respuesta.equalsIgnoreCase("cancelar")) {
                System.out.println("Operación cancelada.");
                return null;
            }

            try {
                // Integer.parseInt convierte un texto como "25" en el número 25.
                // Si el texto es "2.5" o "abc", ocurre un error y salta al "catch".
                int numero = Integer.parseInt(respuesta);

                // ">=" significa "mayor o igual que".
                if (numero >= minimo) {
                    return numero;
                }

                System.out.println("El valor debe ser " + minimo + " o mayor.");
            } catch (NumberFormatException error) {
                // Informa que se requiere un entero y vuelve a pedir el dato.
                System.out.println("Escribe un número entero válido.");
            }
        }
    }


    // ------------------------------------------------------------------------
    // MÉTODO: leerEntrada  (herramienta interna)
    // ------------------------------------------------------------------------
    // Muestra un mensaje y devuelve lo que el usuario escriba.
    // Todos los demás métodos lo usan para no repetir este mismo código.
    private static String leerEntrada(String mensaje) {
        // Lee una línea completa y quita espacios sobrantes al principio y al final.
        // print (sin "ln") escribe el texto SIN saltar de línea, para que el
        // usuario escriba justo a continuación del mensaje.
        System.out.print(mensaje);

        // nextLine() espera a que el usuario escriba y presione Enter.
        // trim() quita los espacios del inicio y del final.
        return entrada.nextLine().trim();
    }


    // ------------------------------------------------------------------------
    // MÉTODO: formatearPrecio  (herramienta interna)
    // ------------------------------------------------------------------------
    // Convierte un número en texto con exactamente 2 decimales (ej. 5 -> "5.00").
    private static String formatearPrecio(double cantidad) {
        // Usa punto decimal y siempre muestra dos cifras para representar dinero.
        // String.format arma un texto siguiendo una "plantilla":
        //   %.2f significa "un número con 2 decimales".
        // Locale.US asegura que el separador decimal sea un PUNTO (5.00) y no
        // una coma (5,00), sin importar la configuración de la computadora.
        return String.format(Locale.US, "%.2f", cantidad);
    }
}