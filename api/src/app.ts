// Crear instancia de fastify
import fastify from "fastify";
//importar la funcion de cierre de conexion a la base de datos
import { cerrarConnection, db } from "./db/dbConnection.js";
// //importar sql de drizzle para poder conectar a la BD y hacer consltas
// import { sql } from "drizzle-orm";

//crear y congigurar la instancia de Fastify y exportarla para su uso en otros módulos
//exportar la funcion de buildApp (buildApp es un nombre que le damos a la funcion que crea la instancia de Fastify)
export function buildApp() {
    // crear la variable app que contiene la instancia de Fastify
    const app = fastify({
        // Configuración de Fastify
        logger: true, // Habilitar el registro de solicitudes y respuestas
    });

    //crear la ruta de prueba para verificar la API
    app.get("/", async () => {
        return {
            message: "LC Admin API",
            status: "online"
        };
    });



    // registrar el cierre de la conexión al apagar Fastify con un hook onClose
    app.addHook("onClose", async () => {
        await cerrarConnection(); // Cerrar la conexión a la base de datos al cerrar la aplicación
    });

    return app; // Devolver la instancia de Fastify
} 