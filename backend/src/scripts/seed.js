require("dotenv").config();

const mongoose = require("mongoose");
const { connectDatabase } = require("../config/database");
const User = require("../models/User");

async function seed() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "Defina SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD en el archivo .env"
    );
  }

  await connectDatabase(process.env.MONGODB_URI);

  const totalUsers = await User.countDocuments();

  if (totalUsers > 0) {
    console.log(
      `Ya existen ${totalUsers} usuario(s). Seed omitido: no se crea el superadministrador.`
    );
    return;
  }

  await User.create({
    name: "Super Administrador",
    email: String(email).trim().toLowerCase(),
    password,
    role: "superadmin",
    active: true,
  });

  console.log(`Superadministrador inicial creado: ${String(email).trim().toLowerCase()}`);
}

seed()
  .catch((error) => {
    console.error("Error en el seed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
