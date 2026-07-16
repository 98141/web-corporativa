const User = require("../models/User");
const { success, fail } = require("../utils/apiResponse");

async function countOtherActiveSuperadmins(userId) {
  return User.countDocuments({
    role: "superadmin",
    active: true,
    _id: { $ne: userId },
  });
}

async function listUsers(req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return success(res, users, "Usuarios obtenidos correctamente");
  } catch (error) {
    return next(error);
  }
}

async function listAssignees(req, res, next) {
  try {
    const users = await User.find({ active: true })
      .select("name email role active avatar")
      .sort({ name: 1 });
    return success(res, users, "Usuarios activos obtenidos correctamente");
  } catch (error) {
    return next(error);
  }
}

async function createUser(req, res, next) {
  try {
    const { name, email, password, role } = req.body;

    const user = await User.create({
      name: name.trim(),
      email: String(email).trim().toLowerCase(),
      password,
      role,
    });

    return success(res, user, "Usuario creado correctamente", 201);
  } catch (error) {
    return next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    const { name, email, role } = req.body;

    const user = await User.findById(id);

    if (!user) {
      return fail(res, "Usuario no encontrado", 404);
    }

    const isSelf = req.user._id.toString() === id;
    const isRoleChange = role !== undefined && role !== user.role;

    if (
      isRoleChange &&
      user.role === "superadmin" &&
      user.active &&
      role !== "superadmin"
    ) {
      const otherActiveSuperadmins = await countOtherActiveSuperadmins(user._id);

      if (otherActiveSuperadmins === 0) {
        return fail(
          res,
          "No se puede degradar al último superadministrador activo del sistema",
          400
        );
      }
    }

    if (isSelf && isRoleChange) {
      return fail(res, "No puedes cambiar tu propio rol", 400);
    }

    if (name !== undefined) user.name = name.trim();
    if (email !== undefined) user.email = String(email).trim().toLowerCase();
    if (role !== undefined) user.role = role;

    await user.save();

    return success(res, user, "Usuario actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updatePassword(req, res, next) {
  try {
    const { id } = req.params;
    const { password } = req.body;

    const user = await User.findById(id).select("+passwordHash");

    if (!user) {
      return fail(res, "Usuario no encontrado", 404);
    }

    user.password = password;
    user.passwordChangedAt = new Date();
    await user.save();

    return success(res, user.toJSON(), "Contraseña actualizada correctamente");
  } catch (error) {
    return next(error);
  }
}

async function toggleActive(req, res, next) {
  try {
    const { id } = req.params;
    const { active } = req.body;

    if (typeof active !== "boolean") {
      return fail(res, "El campo active debe ser verdadero o falso", 400);
    }

    const user = await User.findById(id);

    if (!user) {
      return fail(res, "Usuario no encontrado", 404);
    }

    const isSelf = req.user._id.toString() === id;

    if (user.role === "superadmin" && user.active && active === false) {
      const otherActiveSuperadmins = await countOtherActiveSuperadmins(user._id);

      if (otherActiveSuperadmins === 0) {
        return fail(
          res,
          "No se puede desactivar al último superadministrador activo del sistema",
          400
        );
      }
    }

    if (isSelf && active === false) {
      return fail(res, "No puedes desactivar tu propio usuario", 400);
    }

    user.active = active;
    await user.save();

    return success(
      res,
      user,
      active ? "Usuario activado correctamente" : "Usuario desactivado correctamente"
    );
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listUsers,
  listAssignees,
  createUser,
  updateUser,
  updatePassword,
  toggleActive,
};
