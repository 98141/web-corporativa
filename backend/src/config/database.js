const mongoose = require("mongoose");

// Solo observabilidad: el driver ya reintenta la conexión por debajo, esto
// únicamente deja rastro en el log de incidentes de disponibilidad.
mongoose.connection.on("error", (error) => {
  console.error("MongoDB error de conexión:", error.message);
});
mongoose.connection.on("disconnected", () => {
  console.error("MongoDB desconectado");
});
mongoose.connection.on("reconnected", () => {
  console.log("MongoDB reconectado");
});

async function connectDatabase(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI no está definida en las variables de entorno.");
  }

  mongoose.set("strictQuery", true);

  await mongoose.connect(uri);
  console.log("MongoDB conectado");
}

module.exports = {
  connectDatabase,
};
