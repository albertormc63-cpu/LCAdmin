// importar buildApp desde app.js (ojo, aunque sea en .ts los imports los hacemos con .js)
import { buildApp } from "./app.js"
//importar env.js para poder usar las varialbles de entorno validadas
import { env } from "./config/env.js";

//Creamos variables que usaremos  
//contruimos nuestra app con la funcion buildApp de app.js
const app = buildApp();
// control para vitar apagados simultadnos
let cerrando = false;

// #region Cierre de servidory señales de cierre
//funcion para cerrar el servidor de manera ordenada
async function cerrarServidor(signal: NodeJS.Signals): Promise<void> {
    if (cerrando) return; // si ya se esta cerrando, no hacer nada

    cerrando = true; // marcar que se esta cerrando
    app.log.info(`Recibida señal ${signal}. Cerrando servidor...`);

    try{
        // cerramos la app para que se ejecute el hook onClose y se cierre la conexion a la base de datos
        await app.close(); // cerrar el servidor

        app.log.info("Servidor cerrado correctamente");
        process.exitCode = 0; // indicar que se cerro correctamente
    }
    catch (error) {
        app.log.error(error, "Error al cerrar el servidor");
        //usamos process.exitCode para indicar que hubo un error al cerrar el servidor
        process.exitCode = 1;
    }

}
//escuchamos las señales de cierre del servidor
process.on("SIGINT", () => {
    void cerrarServidor("SIGINT");
}); // SIGINT es la señal que se envia al presionar Ctrl+C
process.on("SIGTERM", () => {
    void cerrarServidor("SIGTERM");
}); // SIGTERM es la señal que se envia al enviar un mensaje de terminación
// #endregion

//iniciamos el servidor en el puerto 3000 y host
const iniciarServidor = async () => {
    try {
        await app.listen({
            port: env.PORT,
            host: env.HOST
        })
        // console.log("Servidor iniciado en http://127.0.0.1:3000");
    }
    catch (error) {
        app.log.error(error);
        process.exit(1);
    }
};

iniciarServidor();
