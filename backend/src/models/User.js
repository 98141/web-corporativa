const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const ROLES = ["superadmin", "admin", "asesor"];
const BCRYPT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "El correo es obligatorio"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [
        function requiresPasswordHash() {
          return !this._password;
        },
        "La contraseña es obligatoria",
      ],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ROLES,
        message: "Rol inválido",
      },
      required: [true, "El rol es obligatorio"],
    },
    active: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
    },
    avatar: {
      type: String,
      trim: true,
      default: "",
    },
    passwordChangedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.virtual("password").set(function setPassword(plainPassword) {
  this._password = plainPassword;
  this.markModified("passwordHash");
});

userSchema.pre("save", async function hashPasswordIfNeeded() {
  if (!this._password) {
    return;
  }

  this.passwordHash = await bcrypt.hash(this._password, BCRYPT_ROUNDS);
  this._password = undefined;
});

userSchema.methods.comparePassword = async function comparePassword(plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.statics.ROLES = ROLES;

const User = mongoose.model("User", userSchema);

module.exports = User;
