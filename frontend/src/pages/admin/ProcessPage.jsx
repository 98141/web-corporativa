import { useEffect, useMemo, useState } from "react";
import Button from "../../components/common/Button/Button";
import Input from "../../components/common/Input/Input";
import Textarea from "../../components/common/Textarea/Textarea";
import Select from "../../components/common/Select/Select";
import ImageUploader from "../../components/admin/ImageUploader/ImageUploader";
import {
  PROCESS_ICONS,
  getProcessIconLabel,
} from "../../constants/processIcons";
import { useToast } from "../../context/ToastContext";
import {
  createProcessStepRequest,
  listProcessStepsAllRequest,
  updateProcessStepActiveRequest,
  updateProcessStepOrderRequest,
  updateProcessStepRequest,
} from "../../services/content.service";
import { getErrorFields } from "../../utils/formErrors";
import { resolveMediaUrl, toThumbPath } from "../../utils/mediaUrl";
import "./catalogAdmin.css";
import "./contentAdmin.css";

const EMPTY_FORM = {
  title: "",
  description: "",
  icon: PROCESS_ICONS[0].id,
  image: "",
};

function sortByOrder(list) {
  return [...list].sort((a, b) => {
    const orderDiff = (a.order ?? 0) - (b.order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a.title || "").localeCompare(String(b.title || ""), "es");
  });
}

function upsertById(list, item) {
  const index = list.findIndex((entry) => entry._id === item._id);
  if (index === -1) {
    return sortByOrder([...list, item]);
  }
  const next = [...list];
  next[index] = item;
  return sortByOrder(next);
}

function moveLocal(list, id, direction, updatedItem) {
  const sorted = sortByOrder(list);
  const index = sorted.findIndex((item) => item._id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= sorted.length) {
    return sorted;
  }
  const next = [...sorted];
  const [removed] = next.splice(index, 1);
  next.splice(target, 0, { ...removed, ...updatedItem });
  return next.map((item, order) => ({ ...item, order }));
}

function ProcessPage() {
  const { showSuccess } = useToast();
  const [steps, setSteps] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const rows = useMemo(() => sortByOrder(steps), [steps]);
  const previewSteps = useMemo(
    () => rows.filter((step) => step.active),
    [rows]
  );

  async function loadData() {
    try {
      const response = await listProcessStepsAllRequest();
      setSteps(sortByOrder(response.data || []));
    } catch {
      // Toast del interceptor
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  }

  function openEdit(step) {
    setEditing(step);
    setForm({
      title: step.title || "",
      description: step.description || "",
      icon: step.icon || PROCESS_ICONS[0].id,
      image: step.image || "",
    });
    setErrors({});
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
  }

  function validate() {
    const next = {};
    if (!form.title.trim()) {
      next.title = "El título es obligatorio";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      icon: form.icon,
      image: form.image || "",
    };

    setSaving(true);
    try {
      const response = editing
        ? await updateProcessStepRequest(editing._id, payload)
        : await createProcessStepRequest({
            ...payload,
            order: rows.length,
          });
      setSteps((current) => upsertById(current, response.data));
      showSuccess("Guardado correctamente");
      closeForm();
    } catch (error) {
      const fields = getErrorFields(error);
      if (fields) {
        setErrors((current) => ({ ...current, ...fields }));
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleMove(step, direction) {
    setSaving(true);
    try {
      const response = await updateProcessStepOrderRequest(step._id, direction);
      setSteps((current) =>
        moveLocal(current, step._id, direction, response.data)
      );
      showSuccess("Guardado correctamente");
    } catch {
      // Toast del interceptor
    } finally {
      setSaving(false);
    }
  }

  async function confirmToggleActive() {
    if (!confirmTarget) return;
    setSaving(true);
    try {
      const response = await updateProcessStepActiveRequest(
        confirmTarget._id,
        !confirmTarget.active
      );
      setSteps((current) => upsertById(current, response.data));
      showSuccess("Guardado correctamente");
      setConfirmTarget(null);
    } catch {
      // Toast del interceptor
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="catalog-admin content-admin">
      <header className="catalog-admin__header">
        <div>
          <h2>Proceso de maquila</h2>
          <p>Etapas ordenables con vista previa del recorrido público.</p>
        </div>
        <Button onClick={openCreate}>Nueva etapa</Button>
      </header>

      <div className="content-admin__preview" aria-label="Vista previa del orden">
        <h4>Vista previa (solo etapas activas)</h4>
        {previewSteps.length === 0 ? (
          <p className="content-admin__hint">No hay etapas activas.</p>
        ) : (
          previewSteps.map((step, index) => (
            <div key={step._id} className="content-admin__preview-step">
              <span className="content-admin__icon-badge">
                {index + 1}. {getProcessIconLabel(step.icon).slice(0, 6)}
              </span>
              <div>
                <strong>{step.title}</strong>
                <span>{step.description || "Sin descripción"}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="catalog-admin__table-wrap">
        {rows.length === 0 ? (
          <p className="catalog-admin__empty">Aún no hay etapas.</p>
        ) : (
          <table className="catalog-admin__table">
            <thead>
              <tr>
                <th>Orden</th>
                <th>Icono</th>
                <th>Título</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((step, index) => {
                const thumb = step.image
                  ? resolveMediaUrl(toThumbPath(step.image))
                  : "";

                return (
                  <tr key={step._id}>
                    <td>
                      <div className="catalog-admin__order">
                        <button
                          type="button"
                          className="catalog-admin__order-btn"
                          aria-label="Subir"
                          disabled={saving || index === 0}
                          onClick={() => handleMove(step, "up")}
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          className="catalog-admin__order-btn"
                          aria-label="Bajar"
                          disabled={saving || index === rows.length - 1}
                          onClick={() => handleMove(step, "down")}
                        >
                          ▼
                        </button>
                      </div>
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <span className="content-admin__icon-badge">
                          {getProcessIconLabel(step.icon).slice(0, 4)}
                        </span>
                        {thumb ? (
                          <img
                            className="catalog-admin__thumb"
                            src={thumb}
                            alt=""
                            onError={(event) => {
                              event.currentTarget.src = resolveMediaUrl(
                                step.image
                              );
                            }}
                          />
                        ) : null}
                      </div>
                    </td>
                    <td>{step.title}</td>
                    <td>
                      <span
                        className={`catalog-admin__badge ${
                          step.active
                            ? "catalog-admin__badge--active"
                            : "catalog-admin__badge--inactive"
                        }`}
                      >
                        {step.active ? "Activa" : "Inactiva"}
                      </span>
                    </td>
                    <td>
                      <div className="catalog-admin__actions">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(step)}
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant={step.active ? "danger" : "secondary"}
                          onClick={() => setConfirmTarget(step)}
                        >
                          {step.active ? "Desactivar" : "Activar"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {formOpen ? (
        <div className="catalog-admin__modal" role="dialog" aria-modal="true">
          <form className="catalog-admin__modal-panel" onSubmit={handleSubmit}>
            <h3>{editing ? "Editar etapa" : "Nueva etapa"}</h3>

            <Input
              label="Título *"
              name="title"
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({ ...current, title: event.target.value }))
              }
              error={errors.title}
              required
            />

            <Textarea
              label="Descripción"
              name="description"
              rows={4}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              error={errors.description}
            />

            <Select
              label="Icono"
              name="icon"
              value={form.icon}
              onChange={(event) =>
                setForm((current) => ({ ...current, icon: event.target.value }))
              }
              error={errors.icon}
            >
              {PROCESS_ICONS.map((icon) => (
                <option key={icon.id} value={icon.id}>
                  {icon.label}
                </option>
              ))}
            </Select>

            <ImageUploader
              label="Imagen (opcional)"
              value={form.image}
              onChange={(image) =>
                setForm((current) => ({ ...current, image }))
              }
            />

            <div className="catalog-admin__modal-actions">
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

      {confirmTarget ? (
        <div className="catalog-admin__modal" role="dialog" aria-modal="true">
          <div className="catalog-admin__modal-panel">
            <h3>
              {confirmTarget.active ? "Desactivar etapa" : "Activar etapa"}
            </h3>
            <p>
              ¿Confirmas{" "}
              {confirmTarget.active ? "desactivar" : "activar"} «
              {confirmTarget.title}»?
            </p>
            <div className="catalog-admin__modal-actions">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setConfirmTarget(null)}
              >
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

export default ProcessPage;
