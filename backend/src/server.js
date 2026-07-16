require("dotenv").config();

const app = require("./app");
const { connectDatabase } = require("./config/database");
const { assertJwtSecret } = require("./config/validateEnv");

assertJwtSecret();

// Red de seguridad: un error no controlado no debe dejar el proceso en un
// estado indefinido. Se registra y se sale limpio para que el gestor de
// procesos (PM2) reinicie con contexto en el log.
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
  process.exit(1);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});

const port = Number(process.env.PORT) || 5000;

async function start() {
  try {
    await connectDatabase(process.env.MONGODB_URI);
    app.listen(port, () => {
      console.log(`Servidor escuchando en el puerto ${port}`);
    });
  } catch (error) {
    console.error("No se pudo iniciar el servidor:", error.message);
    process.exit(1);
  }
}

start();
