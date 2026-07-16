require("dotenv").config();

const app = require("./app");
const { connectDatabase } = require("./config/database");
const { assertJwtSecret } = require("./config/validateEnv");

assertJwtSecret();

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
