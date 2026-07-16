import { useEffect, useState } from "react";
import Button from "../../components/common/Button/Button";
import ConfirmModal from "../../components/ui/ConfirmModal/ConfirmModal";
import PasswordField from "../../components/ui/PasswordField/PasswordField";
import UserAvatar from "../../components/ui/UserAvatar/UserAvatar";
import { ROLE_LABELS, useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  removeOwnAvatarRequest,
  updateOwnAvatarRequest,
  updateOwnPasswordRequest,
} from "../../services/auth.service";
import { getErrorMessage } from "../../services/api";
import { getQuoteStatsRequest } from "../../services/quotes.service";
import {
  QUOTE_STATUSES,
  QUOTE_STATUS_LABELS,
} from "../../utils/quoteLabels";
import { isStrongPassword } from "../../utils/passwordRules";
import "./ProfilePage.css";

const MAX_AVATAR_SIZE = 3 * 1024 * 1024;
const AVATAR_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function ProfilePage() {
  const { user, replaceSession, updateCurrentUser } = useAuth();
  const { showSuccess, showError } = useToast();
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarError, setAvatarError] = useState("");
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [confirmRemoveAvatar, setConfirmRemoveAvatar] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);
  const [myStats, setMyStats] = useState(null);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview("");
      return undefined;
    }

    const url = window.URL.createObjectURL(avatarFile);
    setAvatarPreview(url);
    return () => window.URL.revokeObjectURL(url);
  }, [avatarFile]);

  useEffect(() => {
    if (user?.role !== "asesor") {
      return undefined;
    }

    let cancelled = false;
    getQuoteStatsRequest({ skipLoading: true })
      .then((response) => {
        if (!cancelled) {
          setMyStats(response.data?.assignedToMe?.byStatus || {});
        }
      })
      .catch(() => {
        if (!cancelled) setMyStats({});
      });

    return () => {
      cancelled = true;
    };
  }, [user?.role]);

  function handleAvatarSelection(event) {
    const file = event.target.files?.[0];
    setAvatarError("");

    if (!file) {
      setAvatarFile(null);
      return;
    }
    if (!AVATAR_TYPES.has(file.type)) {
      setAvatarError("Formato no permitido. Usa JPG, PNG o WEBP.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_AVATAR_SIZE) {
      setAvatarError(
        "La imagen supera 3MB. Reduce su peso e intenta de nuevo."
      );
      event.target.value = "";
      return;
    }

    setAvatarFile(file);
  }

  async function handleAvatarUpload() {
    if (!avatarFile) return;
    setSavingAvatar(true);
    try {
      const response = await updateOwnAvatarRequest(avatarFile);
      updateCurrentUser(response.data);
      setAvatarFile(null);
      showSuccess("Avatar actualizado");
    } catch (error) {
      showError(getErrorMessage(error, "No fue posible actualizar el avatar"));
    } finally {
      setSavingAvatar(false);
    }
  }

  async function handleAvatarRemove() {
    setSavingAvatar(true);
    try {
      const response = await removeOwnAvatarRequest();
      updateCurrentUser(response.data);
      setAvatarFile(null);
      setConfirmRemoveAvatar(false);
      showSuccess("Avatar eliminado");
    } catch (error) {
      showError(getErrorMessage(error, "No fue posible eliminar el avatar"));
    } finally {
      setSavingAvatar(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    const errors = {};
    if (!currentPassword) {
      errors.currentPassword = "La contraseña actual es obligatoria";
    }
    if (!isStrongPassword(newPassword)) {
      errors.newPassword = "La nueva contraseña no cumple todos los requisitos";
    }
    if (newPassword !== confirmPassword) {
      errors.confirmPassword = "Las contraseñas no coinciden";
    }
    if (currentPassword && currentPassword === newPassword) {
      errors.newPassword = "La nueva contraseña debe ser diferente de la actual";
    }

    setPasswordErrors(errors);
    if (Object.keys(errors).length) return;

    setSavingPassword(true);
    try {
      const response = await updateOwnPasswordRequest(
        currentPassword,
        newPassword
      );
      replaceSession(response.data.token, response.data.user);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showSuccess("Contraseña actualizada");
    } catch (error) {
      const message = getErrorMessage(
        error,
        "No fue posible actualizar la contraseña"
      );
      if (message === "La contraseña actual no es correcta") {
        setPasswordErrors({ currentPassword: message });
      } else {
        showError(message);
      }
    } finally {
      setSavingPassword(false);
    }
  }

  const lastLogin = user?.lastLogin
    ? new Date(user.lastLogin).toLocaleString("es-CO", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Nunca";

  return (
    <section className="profile-page">
      <header className="profile-page__header">
        <h2>Mi perfil</h2>
        <p>Administra tu imagen y la seguridad de tu cuenta.</p>
      </header>

      <div className="profile-page__grid">
        <article className="profile-page__card">
          <h3>Identidad</h3>
          <div className="profile-page__identity">
            <UserAvatar
              user={avatarPreview ? { ...user, avatar: avatarPreview } : user}
              size="lg"
            />
            <div>
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
              <span className={`profile-page__role profile-page__role--${user?.role}`}>
                {ROLE_LABELS[user?.role] || user?.role}
              </span>
            </div>
          </div>
          <dl className="profile-page__details">
            <div>
              <dt>Nombre</dt>
              <dd>{user?.name}</dd>
            </div>
            <div>
              <dt>Correo</dt>
              <dd>{user?.email}</dd>
            </div>
            <div>
              <dt>Rol</dt>
              <dd>{ROLE_LABELS[user?.role] || user?.role}</dd>
            </div>
            <div>
              <dt>Último acceso</dt>
              <dd>{lastLogin}</dd>
            </div>
          </dl>
          <p className="profile-page__hint">
            Para modificar estos datos contacta a un superadministrador.
          </p>

          <div className="profile-page__avatar-actions">
            <label>
              <span>Cambiar avatar</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleAvatarSelection}
              />
            </label>
            {avatarError ? (
              <span className="ui-field__error">{avatarError}</span>
            ) : null}
            <div>
              <Button
                type="button"
                loading={savingAvatar}
                disabled={!avatarFile}
                onClick={handleAvatarUpload}
              >
                Guardar avatar
              </Button>
              {user?.avatar ? (
                <Button
                  type="button"
                  variant="danger"
                  disabled={savingAvatar}
                  onClick={() => setConfirmRemoveAvatar(true)}
                >
                  Quitar avatar
                </Button>
              ) : null}
            </div>
          </div>
        </article>

        <article className="profile-page__card">
          <h3>Cambiar contraseña</h3>
          <form className="profile-page__password" onSubmit={handlePasswordSubmit}>
            <PasswordField
              label="Contraseña actual"
              name="currentPassword"
              value={currentPassword}
              onChange={(event) => {
                setCurrentPassword(event.target.value);
                setPasswordErrors((current) => ({
                  ...current,
                  currentPassword: "",
                }));
              }}
              error={passwordErrors.currentPassword}
              autoComplete="current-password"
              showRequirements={false}
              required
            />
            <PasswordField
              label="Nueva contraseña"
              name="newPassword"
              value={newPassword}
              onChange={(event) => {
                setNewPassword(event.target.value);
                setPasswordErrors((current) => ({
                  ...current,
                  newPassword: "",
                }));
              }}
              error={passwordErrors.newPassword}
              required
            />
            <PasswordField
              label="Confirmar nueva contraseña"
              name="confirmPassword"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setPasswordErrors((current) => ({
                  ...current,
                  confirmPassword: "",
                }));
              }}
              error={passwordErrors.confirmPassword}
              showRequirements={false}
              required
            />
            <Button type="submit" loading={savingPassword}>
              Actualizar contraseña
            </Button>
          </form>
        </article>
      </div>

      {user?.role === "asesor" ? (
        <article className="profile-page__card profile-page__stats">
          <div className="profile-page__stats-head">
            <div>
              <h3>Mis solicitudes</h3>
              <p>Solicitudes actualmente asignadas a ti.</p>
            </div>
            <Button variant="ghost" to="/admin/solicitudes">
              Ir a la bandeja
            </Button>
          </div>
          <div className="profile-page__stats-grid">
            {QUOTE_STATUSES.map((status) => (
              <div key={status}>
                <strong>{myStats?.[status] || 0}</strong>
                <span>{QUOTE_STATUS_LABELS[status]}</span>
              </div>
            ))}
          </div>
        </article>
      ) : null}

      <ConfirmModal
        open={confirmRemoveAvatar}
        title="Quitar avatar"
        message="Se eliminará tu imagen de perfil y volverán a mostrarse tus iniciales."
        variant="danger"
        confirmText="Sí, quitar"
        loading={savingAvatar}
        onCancel={() => setConfirmRemoveAvatar(false)}
        onConfirm={handleAvatarRemove}
      />
    </section>
  );
}

export default ProfilePage;
