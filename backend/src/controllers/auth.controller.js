const User = require("../models/User");
const { signToken } = require("../utils/jwt");
const { success, fail } = require("../utils/apiResponse");
const { saveAvatar, removeAvatar } = require("../services/avatar.service");

const CREDENTIALS_ERROR = "Credenciales incorrectas";

async function login(req, res, next) {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const password = String(req.body.password || "");

    const user = await User.findOne({ email }).select("+passwordHash");

    if (!user || !user.active || !(await user.comparePassword(password))) {
      return fail(res, CREDENTIALS_ERROR, 401);
    }

    user.lastLogin = new Date();
    await user.save();

    const token = signToken(user);

    return success(
      res,
      {
        token,
        user: user.toJSON(),
      },
      "Inicio de sesión exitoso"
    );
  } catch (error) {
    return next(error);
  }
}

async function me(req, res, next) {
  try {
    return success(res, req.user, "Usuario autenticado");
  } catch (error) {
    return next(error);
  }
}

async function updateOwnPassword(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select("+passwordHash");
    if (!user || !(await user.comparePassword(req.body.currentPassword))) {
      return fail(res, "La contraseña actual no es correcta", 400);
    }

    if (await user.comparePassword(req.body.newPassword)) {
      return fail(
        res,
        "La nueva contraseña debe ser diferente de la contraseña actual",
        400
      );
    }

    user.password = req.body.newPassword;
    user.passwordChangedAt = new Date();
    await user.save();

    const token = signToken(user, {
      issuedAt: Math.ceil(Date.now() / 1000),
    });
    return success(
      res,
      {
        token,
        user: user.toJSON(),
      },
      "Contraseña actualizada"
    );
  } catch (error) {
    return next(error);
  }
}

async function updateOwnAvatar(req, res, next) {
  try {
    const remove = req.body?.remove === true || req.body?.remove === "true";
    const previousAvatar = req.user.avatar || "";

    if (remove) {
      req.user.avatar = "";
      await req.user.save();
      await removeAvatar(previousAvatar);
      return success(res, req.user, "Avatar eliminado correctamente");
    }

    if (!req.file) {
      return fail(
        res,
        "Selecciona una imagen JPG, PNG o WEBP de máximo 3MB e intenta de nuevo.",
        400
      );
    }

    let nextAvatar;
    try {
      nextAvatar = await saveAvatar(req.file);
    } catch (uploadError) {
      console.error("[avatar] Error al procesar o guardar:", uploadError.message);
      return fail(
        res,
        "No se pudo procesar la imagen. Verifica que sea un JPG, PNG o WEBP válido e intenta de nuevo.",
        400
      );
    }

    try {
      req.user.avatar = nextAvatar;
      await req.user.save();
    } catch (saveError) {
      if (nextAvatar) {
        await removeAvatar(nextAvatar);
      }
      throw saveError;
    }

    await removeAvatar(previousAvatar);
    return success(res, req.user, "Avatar actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  login,
  me,
  updateOwnPassword,
  updateOwnAvatar,
};
