public class EjemploArreglo {
    public static void main(String[] args) {
        // Crear un arreglo de enteros con 5 posiciones
        int[] numeros = {10, 20, 30, 40, 50};

        // Acceder al primer elemento
        System.out.println(numeros[0]); // 10

        // Recorrer todos los elementos
        for (int i = 0; i < numeros.length; i++) {
            System.out.println("Posición " + i + ": " + numeros[i]);
        }

        // Forma simplificada para recorrer un arreglo
        for (int numero : numeros) {
            System.out.println(numero);
        }
    }
}