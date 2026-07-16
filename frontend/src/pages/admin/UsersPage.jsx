import { useEffect, useMemo, useState } from "react";
import Button from "../../components/common/Button/Button";
import Input from "../../components/common/Input/Input";
import { useAuth, ROLE_LABELS } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  createUserRequest,
  listUsersRequest,
  toggleUserActiveRequest,
  updatePasswordRequest,
  updateUserRequest,
} from "../../services/users.service";
import { getErrorFields } from "../../utils/formErrors";
import "./UsersPage.css";

const EMPTY_FORM = {
  name: "",
  email: "",
  password: "",
  role: "asesor",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

function formatLastLogin(value) {
  if (!value) {
    return "Nunca";
  }

  return new Date(value).toLocaleString("es-CO", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function upsertUser(list, user) {
  const index = list.findIndex((item) => item._id === user._id);
  if (index === -1) {
    return [user, ...list];
  }

  const next = [...list];
  next[index] = user;
  return next;
}

function UsersPage() {
  const { user: currentUser } = useAuth();
  const { showSuccess } = useToast();
  const [users, setUsers] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [passwordTarget, setPasswordTarget] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const activeSuperadmins = useMemo(
    () => users.filter((user) => user.role === "superadmin" && user.active).length,
    [users]
  );

  async function loadUsers() {
    try {
      const response = await listUsersRequest();
      setUsers(response.data || []);
    } catch {
      // Toast automático del interceptor
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  function openCreate() {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormOpen(true);
  }

  function openEdit(user) {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
    });
    setFormErrors({});
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function validateForm() {
    const errors = {};
    const isSelf = editingUser && currentUser?._id === editingUser._id;

    if (!form.name.trim()) {
      errors.name = "El nombre es obligatorio";
    }

    if (!EMAIL_REGEX.test(form.email.trim())) {
      errors.email = "El correo no es válido";
    }

    if (!editingUser && !PASSWORD_REGEX.test(form.password)) {
      errors.password =
        "La contraseña debe tener al menos 8 caracteres e incluir letras y números";
    }

    if (!["superadmin", "admin", "asesor"].includes(form.role)) {
      errors.role = "El rol no es válido";
    }

    if (isSelf && form.role !== editingUser.role) {
      errors.role = "No puedes cambiar tu propio rol";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validateForm()) {
      return;
    }

    setSaving(true);

    try {
      if (editingUser) {
        const response = await updateUserRequest(editingUser._id, {
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
        });
        setUsers((current) => upsertUser(current, response.data));
      } else {
        const response = await createUserRequest({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
        });
        setUsers((current) => upsertUser(current, response.data));
      }

      showSuccess("Guardado correctamente");
      closeForm();
    } catch (error) {
      const fields = getErrorFields(error);
      if (fields) {
        setFormErrors((current) => ({ ...current, ...fields }));
      }
      // Toast solo si no hay fields (interceptor lo omite cuando hay fields)
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    if (!PASSWORD_REGEX.test(newPassword)) {
      setPasswordError(
        "La contraseña debe tener al menos 8 caracteres e incluir letras y números"
      );
      return;
    }

    setSaving(true);

    try {
      const response = await updatePasswordRequest(passwordTarget._id, newPassword);
      setUsers((current) => upsertUser(current, response.data));
      showSuccess("Guardado correctamente");
      setPasswordTarget(null);
      setNewPassword("");
      setPasswordError("");
    } catch {
      // Toast automático del interceptor
    } finally {
      setSaving(false);
    }
  }

  async function confirmToggleActive() {
    if (!confirmTarget) {
      return;
    }

    setSaving(true);

    try {
      const response = await toggleUserActiveRequest(
        confirmTarget._id,
        !confirmTarget.active
      );
      setUsers((current) => upsertUser(current, response.data));
      showSuccess("Guardado correctamente");
      setConfirmTarget(null);
    } catch {
      // Toast automático del interceptor
    } finally {
      setSaving(false);
    }
  }

  function canDeactivate(user) {
    if (currentUser?._id === user._id) {
      return {
        allowed: false,
        reason: "No puedes desactivar tu propio usuario",
      };
    }

    if (user.role === "superadmin" && user.active && activeSuperadmins <= 1) {
      return {
        allowed: false,
        reason: "No se puede desactivar al último superadministrador activo",
      };
    }

    return { allowed: true, reason: "" };
  }

  const isEditingSelf = Boolean(editingUser && currentUser?._id === editingUser._id);

  return (
    <section className="users-page">
      <header className="users-page__header">
        <div>
          <h2>Usuarios</h2>
          <p>Gestión exclusiva para el rol superadministrador.</p>
        </div>
        <Button onClick={openCreate}>Nuevo usuario</Button>
      </header>

      <div className="users-page__table-wrap">
        <table className="users-page__table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Último acceso</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const deactivation = canDeactivate(user);

              return (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`users-page__role users-page__role--${user.role}`}>
                      {ROLE_LABELS[user.role] || user.role}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`users-page__badge ${
                        user.active
                          ? "users-page__badge--active"
                          : "users-page__badge--inactive"
                      }`}
                    >
                      {user.active ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td>{formatLastLogin(user.lastLogin)}</td>
                  <td>
                    <div className="users-page__actions">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(user)}>
                        Editar
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setPasswordTarget(user);
                          setNewPassword("");
                          setPasswordError("");
                        }}
                      >
                        Contraseña
                      </Button>
                      <span
                        className="users-page__tooltip-wrap"
                        title={!deactivation.allowed ? deactivation.reason : undefined}
                      >
                        <Button
                          size="sm"
                          variant={user.active ? "danger" : "secondary"}
                          disabled={!deactivation.allowed}
                          onClick={() => setConfirmTarget(user)}
                        >
                          {user.active ? "Desactivar" : "Activar"}
                        </Button>
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {formOpen ? (
        <div className="users-page__modal" role="dialog" aria-modal="true">
          <form className="users-page__modal-panel" onSubmit={handleSubmit}>
            <h3>{editingUser ? "Editar usuario" : "Nuevo usuario"}</h3>

            <Input
              label="Nombre"
              name="name"
              value={form.name}
              onChange={handleChange}
              error={formErrors.name}
              required
            />

            <Input
              label="Correo electrónico"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              error={formErrors.email}
              required
            />

            {!editingUser ? (
              <Input
                label="Contraseña"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                error={formErrors.password}
                required
              />
            ) : null}

            <label className="ui-field" htmlFor="role">
              <span className="ui-field__label">Rol</span>
              <select
                id="role"
                name="role"
                className="ui-field__select"
                value={form.role}
                onChange={handleChange}
                disabled={isEditingSelf}
                title={
                  isEditingSelf ? "No puedes cambiar tu propio rol" : undefined
                }
                required
              >
                <option value="superadmin">Superadministrador</option>
                <option value="admin">Administrador</option>
                <option value="asesor">Asesor comercial</option>
              </select>
              {formErrors.role ? (
                <span className="ui-field__error">{formErrors.role}</span>
              ) : null}
              {isEditingSelf ? (
                <span className="users-page__hint">
                  No puedes cambiar tu propio rol
                </span>
              ) : null}
            </label>

            <div className="users-page__modal-actions">
              <Button type="button" variant="ghost" onClick={closeForm}>
                Cancelar
              </Button>
              <Button type="submit" loading={saving}>
                Guardar
              </Button>
            </div>
          </form>
        </div>
      ) : null}

      {passwordTarget ? (
        <div className="users-page__modal" role="dialog" aria-modal="true">
          <form className="users-page__modal-panel" onSubmit={handlePasswordSubmit}>
            <h3>Cambiar contraseña</h3>
            <p>
              Usuario: <strong>{passwordTarget.name}</strong>
            </p>
            <Input
              label="Nueva contraseña"
              name="newPassword"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              error={passwordError}
              required
            />
            <div className="users-page__modal-actions">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setPasswordTarget(null);
                  setNewPassword("");
                  setPasswordError("");
                }}
              >
                Cancelar
              </Button>
              <Button type="submit" loading={saving}>
                Actualizar contraseña
              </Button>
            </div>
          </form>
        </div>
      ) : null}

      {confirmTarget ? (
        <div className="users-page__modal" role="dialog" aria-modal="true">
          <div className="users-page__modal-panel">
            <h3>{confirmTarget.active ? "Desactivar usuario" : "Activar usuario"}</h3>
            <p>
              ¿Confirmas que deseas{" "}
              {confirmTarget.active ? "desactivar" : "activar"} a{" "}
              <strong>{confirmTarget.name}</strong>?
            </p>
            <div className="users-page__modal-actions">
              <Button type="button" variant="ghost" onClick={() => setConfirmTarget(null)}>
                Cancelar
              </Button>
              <Button
                type="button"
                variant={confirmTarget.active ? "danger" : "primary"}
                loading={saving}
                onClick={confirmToggleActive}
              >
                Confirmar
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default UsersPage;
