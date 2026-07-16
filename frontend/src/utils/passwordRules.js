export const PASSWORD_REQUIREMENTS = [
  {
    id: "length",
    label: "Mínimo 8 caracteres",
    test: (password) => password.length >= 8,
  },
  {
    id: "uppercase",
    label: "Una letra mayúscula",
    test: (password) => /[A-Z]/.test(password),
  },
  {
    id: "lowercase",
    label: "Una letra minúscula",
    test: (password) => /[a-z]/.test(password),
  },
  {
    id: "number",
    label: "Un número",
    test: (password) => /\d/.test(password),
  },
  {
    id: "special",
    label: "Un carácter especial",
    test: (password) => /[^A-Za-z0-9\s]/.test(password),
  },
];

export function isStrongPassword(password = "") {
  return PASSWORD_REQUIREMENTS.every((requirement) =>
    requirement.test(password)
  );
}
