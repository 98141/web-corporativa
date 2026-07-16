import { useEffect, useMemo, useState } from "react";
import Button from "../../components/common/Button/Button";
import Input from "../../components/common/Input/Input";
import Textarea from "../../components/common/Textarea/Textarea";
import ImageUploader from "../../components/admin/ImageUploader/ImageUploader";
import { useToast } from "../../context/ToastContext";
import {
  createTestimonialRequest,
  deleteTestimonialRequest,
  listTestimonialsAllRequest,
  updateTestimonialOrderRequest,
  updateTestimonialPublishRequest,
  updateTestimonialRequest,
} from "../../services/content.service";
import { getErrorFields } from "../../utils/formErrors";
import { resolveMediaUrl, toThumbPath } from "../../utils/mediaUrl";
import "./catalogAdmin.css";
import "./contentAdmin.css";

const EMPTY_FORM = {
  name: "",
  company: "",
  text: "",
  logo: "",
};

function sortByOrder(list) {
  return [...list].sort((a, b) => {
    const orderDiff = (a.order ?? 0) - (b.order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a.name || "").localeCompare(String(b.name || ""), "es");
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

function TestimonialsPage() {
  const { showSuccess } = useToast();
  const [items, setItems] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const rows = useMemo(() => sortByOrder(items), [items]);

  async function loadData() {
    try {
      const response = await listTestimonialsAllRequest();
      setItems(sortByOrder(response.data || []));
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

  function openEdit(item) {
    setEditing(item);
    setForm({
      name: item.name || "",
      company: item.company || "",
      text: item.text || "",
      logo: item.logo || "",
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
    if (!form.name.trim()) next.name = "El nombre es obligatorio";
    if (!form.text.trim()) next.text = "El testimonio es obligatorio";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      company: form.company.trim(),
      text: form.text.trim(),
      logo: form.logo || "",
    };

    setSaving(true);
    try {
      const response = editing
        ? await updateTestimonialRequest(editing._id, payload)
        : await createTestimonialRequest({
            ...payload,
            order: rows.length,
            published: false,
          });
      setItems((current) => upsertById(current, response.data));
      showSuccess(
        editing
          ? "Guardado correctamente"
          : "Testimonio creado como borrador. Publícalo solo con autorización del cliente."
      );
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

  async function handleMove(item, direction) {
    setSaving(true);
    try {
      const response = await updateTestimonialOrderRequest(item._id, direction);
      setItems((current) =>
        moveLocal(current, item._id, direction, response.data)
      );
      showSuccess("Guardado correctamente");
    } catch {
      // Toast del interceptor
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(item) {
    setSaving(true);
    try {
      const response = await updateTestimonialPublishRequest(
        item._id,
        !item.published
      );
      setItems((current) => upsertById(current, response.data));
      showSuccess("Guardado correctamente");
    } catch {
      // Toast del interceptor
    } finally {
      setSaving(false);
    }
  }

  async function handleUnpublish(item) {
    setSaving(true);
    try {
      const response = await deleteTestimonialRequest(item._id);
      setItems((current) => upsertById(current, response.data));
      showSuccess("Guardado correctamente");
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
          <h2>Testimonios</h2>
          <p>
            Los testimonios nuevos nacen despublicados: requieren autorización
            explícita del cliente antes de publicar.
          </p>
        </div>
        <Button onClick={openCreate}>Nuevo testimonio</Button>
      </header>

      <p className="content-admin__hint" style={{ marginBottom: "1rem" }}>
        Hint: no publiques un testimonio sin confirmación del cliente. El
        estado por defecto es borrador.
      </p>

      <div className="catalog-admin__table-wrap">
        {rows.length === 0 ? (
          <p className="catalog-admin__empty">Aún no hay testimonios.</p>
        ) : (
          <table className="catalog-admin__table">
            <thead>
              <tr>
                <th>Orden</th>
                <th>Logo</th>
                <th>Nombre</th>
                <th>Empresa</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item, index) => {
                const thumb = item.logo
                  ? resolveMediaUrl(toThumbPath(item.logo))
                  : "";

                return (
                  <tr key={item._id}>
                    <td>
                      <div className="catalog-admin__order">
                        <button
                          type="button"
                          className="catalog-admin__order-btn"
                          aria-label="Subir"
                          disabled={saving || index === 0}
                          onClick={() => handleMove(item, "up")}
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          className="catalog-admin__order-btn"
                          aria-label="Bajar"
                          disabled={saving || index === rows.length - 1}
                          onClick={() => handleMove(item, "down")}
                        >
                          ▼
                        </button>
                      </div>
                    </td>
                    <td>
                      {thumb ? (
                        <img
                          className="catalog-admin__thumb"
                          src={thumb}
                          alt=""
                          onError={(event) => {
                            event.currentTarget.src = resolveMediaUrl(item.logo);
                          }}
                        />
                      ) : (
                        <span className="catalog-admin__thumb catalog-admin__thumb--empty">
                          —
                        </span>
                      )}
                    </td>
                    <td>{item.name}</td>
                    <td>{item.company || "—"}</td>
                    <td>
                      <span
                        className={`catalog-admin__badge ${
                          item.published
                            ? "catalog-admin__badge--published"
                            : "catalog-admin__badge--draft"
                        }`}
                      >
                        {item.published ? "Publicado" : "Borrador"}
                      </span>
                    </td>
                    <td>
                      <div className="catalog-admin__actions">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(item)}
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant={item.published ? "danger" : "secondary"}
                          disabled={saving}
                          onClick={() =>
                            item.published
                              ? handleUnpublish(item)
                              : handleTogglePublish(item)
                          }
                        >
                          {item.published ? "Despublicar" : "Publicar"}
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
            <h3>{editing ? "Editar testimonio" : "Nuevo testimonio"}</h3>

            {!editing ? (
              <p className="content-admin__hint">
                Se creará como borrador. Solo publícalo con autorización del
                cliente.
              </p>
            ) : null}

            <Input
              label="Nombre *"
              name="name"
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              error={errors.name}
              required
            />

            <Input
              label="Empresa"
              name="company"
              value={form.company}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  company: event.target.value,
                }))
              }
              error={errors.company}
            />

            <Textarea
              label="Testimonio *"
              name="text"
              rows={5}
              value={form.text}
              onChange={(event) =>
                setForm((current) => ({ ...current, text: event.target.value }))
              }
              error={errors.text}
              required
            />

            <ImageUploader
              label="Logo (opcional)"
              value={form.logo}
              onChange={(logo) =>
                setForm((current) => ({ ...current, logo }))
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
    </section>
  );
}

export default TestimonialsPage;
