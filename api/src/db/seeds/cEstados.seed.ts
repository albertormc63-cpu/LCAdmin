//importamos conexión a la BD y la función para cerrar la conexión
import {db, cerrarConnection } from "../dbConnection.js";
//importamos la tabla de estados de corridos
import { c_estados } from "../schema.js";

// arreglo para almacenar los datos de estados de corridos
const estadosIniciales = [
    { id: 1, status: "Pendiente" },
    { id: 2, status: "Escribiendo" },
    { id: 3, status: "Composición" },
    { id: 4, status: "Grabación de instrumentos" },
    { id: 5, status: "Voz" },
    { id: 6, status: "Terminada" },
];

//exportar la función para insertar los datos de estados 
export async function insertarEstadosIniciales(): Promise<void> {
    await db
        .insert(c_estados)
        .values(estadosIniciales)
        .onConflictDoNothing()
}

insertarEstadosIniciales()
    .then(() => {
        console.log("Datos de estados de corridos insertados correctamente.");
    })
    .catch((error) => {
        console.error("Error al insertar los datos de estados de corridos:", error);
        process.exitCode = 1; // Salir con un código de error
    })
    .finally(async () => {
        await cerrarConnection();
        process.exitCode = 0; // Salir con un código de éxito
    });
