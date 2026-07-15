function assertJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    console.error(
      "Configuración inválida: JWT_SECRET debe estar definida y tener al menos 32 caracteres."
    );
    process.exit(1);
  }
}

module.exports = {
  assertJwtSecret,
};
