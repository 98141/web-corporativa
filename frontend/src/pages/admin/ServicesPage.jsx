import { useEffect, useMemo, useState } from "react";
import Button from "../../components/common/Button/Button";
import Input from "../../components/common/Input/Input";
import Textarea from "../../components/common/Textarea/Textarea";
import ImageUploader from "../../components/admin/ImageUploader/ImageUploader";
import { useToast } from "../../context/ToastContext";
import {
  createServiceRequest,
  deleteServiceRequest,
  listServicesAllRequest,
  updateServiceOrderRequest,
  updateServicePublishRequest,
  updateServiceRequest,
} from "../../services/services.service";
import { getErrorFields } from "../../utils/formErrors";
import { resolveMediaUrl, toThumbPath } from "../../utils/mediaUrl";
import "./catalogAdmin.css";

const EMPTY_FORM = {
  name: "",
  description: "",
  benefits: [""],
  images: [],
  seoTitle: "",
  seoDescription: "",
};

function sortByOrder(list) {
  return [...list].sort((a, b) => {
    const orderDiff = (a.order ?? 0) - (b.order ?? 0);
    if (orderDiff !== 0) {
      return orderDiff;
    }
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

function ServicesPage() {
  const { showSuccess } = useToast();
  const [services, setServices] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [publishTarget, setPublishTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const seoCount = form.seoDescription.length;
  const rows = useMemo(() => sortByOrder(services), [services]);

  async function loadServices() {
    try {
      const response = await listServicesAllRequest();
      setServices(sortByOrder(response.data || []));
    } catch {
      // Toast del interceptor
    }
  }

  useEffect(() => {
    loadServices();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  }

  function openEdit(service) {
    setEditing(service);
    setForm({
      name: service.name || "",
      description: service.description || "",
      benefits:
        Array.isArray(service.benefits) && service.benefits.length
          ? service.benefits
          : [""],
      images: Array.isArray(service.images) ? service.images : [],
      seoTitle: service.seo?.title || "",
      seoDescription: service.seo?.description || "",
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

  function updateBenefit(index, value) {
    setForm((current) => {
      const benefits = [...current.benefits];
      benefits[index] = value;
      return { ...current, benefits };
    });
  }

  function addBenefit() {
    setForm((current) => ({
      ...current,
      benefits: [...current.benefits, ""],
    }));
  }

  function removeBenefit(index) {
    setForm((current) => {
      const benefits = current.benefits.filter((_, i) => i !== index);
      return { ...current, benefits: benefits.length ? benefits : [""] };
    });
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) {
      next.name = "El nombre es obligatorio";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) {
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      benefits: form.benefits.map((item) => item.trim()).filter(Boolean),
      images: form.images,
      seo: {
        title: form.seoTitle.trim(),
        description: form.seoDescription.trim().slice(0, 160),
      },
    };

    setSaving(true);
    try {
      const response = editing
        ? await updateServiceRequest(editing._id, payload)
        : await createServiceRequest(payload);

      setServices((current) => upsertById(current, response.data));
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

  async function handleMove(service, direction) {
    setSaving(true);
    try {
      const response = await updateServiceOrderRequest(service._id, direction);
      setServices((current) =>
        moveLocal(current, service._id, direction, response.data)
      );
      showSuccess("Guardado correctamente");
    } catch {
      // Toast del interceptor
    } finally {
      setSaving(false);
    }
  }

  async function confirmPublish() {
    if (!publishTarget) {
      return;
    }

    setSaving(true);
    try {
      const response = await updateServicePublishRequest(
        publishTarget._id,
        !publishTarget.published
      );
      setServices((current) => upsertById(current, response.data));
      showSuccess("Guardado correctamente");
      setPublishTarget(null);
    } catch {
      // Toast del interceptor
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) {
      return;
    }

    setSaving(true);
    try {
      await deleteServiceRequest(deleteTarget._id);
      setServices((current) =>
        current.filter((item) => item._id !== deleteTarget._id)
      );
      showSuccess("Guardado correctamente");
      setDeleteTarget(null);
    } catch {
      // Toast del interceptor
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="catalog-admin">
      <header className="catalog-admin__header">
        <div>
          <h2>Servicios</h2>
          <p>Soluciones que Naisad ofrece al cliente (independientes del catálogo de productos).</p>
        </div>
        <Button onClick={openCreate}>Nuevo servicio</Button>
      </header>

      <div className="catalog-admin__table-wrap">
        {rows.length === 0 ? (
          <p className="catalog-admin__empty">Aún no hay servicios.</p>
        ) : (
          <table className="catalog-admin__table">
            <thead>
              <tr>
                <th>Orden</th>
                <th>Imagen</th>
                <th>Nombre</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((service, index) => {
                const cover = service.images?.[0] || "";
                const thumb = cover
                  ? resolveMediaUrl(toThumbPath(cover))
                  : "";

                return (
                  <tr key={service._id}>
                    <td>
                      <div className="catalog-admin__order">
                        <button
                          type="button"
                          className="catalog-admin__order-btn"
                          aria-label="Subir"
                          disabled={saving || index === 0}
                          onClick={() => handleMove(service, "up")}
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          className="catalog-admin__order-btn"
                          aria-label="Bajar"
                          disabled={saving || index === rows.length - 1}
                          onClick={() => handleMove(service, "down")}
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
                            event.currentTarget.src = resolveMediaUrl(cover);
                          }}
                        />
                      ) : (
                        <span className="catalog-admin__thumb catalog-admin__thumb--empty">
                          —
                        </span>
                      )}
                    </td>
                    <td>{service.name}</td>
                    <td>
                      <span
                        className={`catalog-admin__badge ${
                          service.published
                            ? "catalog-admin__badge--published"
                            : "catalog-admin__badge--draft"
                        }`}
                      >
                        {service.published ? "Publicado" : "Borrador"}
                      </span>
                    </td>
                    <td>
                      <div className="catalog-admin__actions">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(service)}
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setPublishTarget(service)}
                        >
                          {service.published ? "Despublicar" : "Publicar"}
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setDeleteTarget(service)}
                        >
                          Eliminar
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
            <h3>{editing ? "Editar servicio" : "Nuevo servicio"}</h3>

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
            />

            <div className="catalog-admin__benefits">
              <span className="ui-field__label">Beneficios</span>
              {form.benefits.map((benefit, index) => (
                <div key={`benefit-${index}`} className="catalog-admin__benefits-row">
                  <Input
                    label={`Beneficio ${index + 1}`}
                    name={`benefit-${index}`}
                    value={benefit}
                    onChange={(event) => updateBenefit(index, event.target.value)}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => removeBenefit(index)}
                    disabled={form.benefits.length === 1 && !benefit}
                  >
                    Quitar
                  </Button>
                </div>
              ))}
              <div className="catalog-admin__benefits-actions">
                <Button type="button" size="sm" variant="secondary" onClick={addBenefit}>
                  Agregar beneficio
                </Button>
              </div>
            </div>

            <ImageUploader
              label="Imágenes"
              multiple
              maxFiles={8}
              value={form.images}
              onChange={(images) =>
                setForm((current) => ({ ...current, images }))
              }
            />

            <details className="catalog-admin__seo">
              <summary>SEO (opcional)</summary>
              <div className="catalog-admin__seo-body">
                <Input
                  label="Título SEO"
                  name="seoTitle"
                  value={form.seoTitle}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      seoTitle: event.target.value,
                    }))
                  }
                />
                <div>
                  <Textarea
                    label="Descripción SEO"
                    name="seoDescription"
                    rows={3}
                    maxLength={160}
                    value={form.seoDescription}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        seoDescription: event.target.value.slice(0, 160),
                      }))
                    }
                  />
                  <span
                    className={`catalog-admin__counter ${
                      seoCount >= 150 ? "catalog-admin__counter--warn" : ""
                    }`}
                  >
                    {seoCount}/160
                  </span>
                </div>
              </div>
            </details>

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

      {publishTarget ? (
        <div className="catalog-admin__modal" role="dialog" aria-modal="true">
          <div className="catalog-admin__modal-panel">
            <h3>
              {publishTarget.published ? "Despublicar servicio" : "Publicar servicio"}
            </h3>
            <p>
              ¿Confirmas{" "}
              {publishTarget.published ? "despublicar" : "publicar"}{" "}
              <strong>{publishTarget.name}</strong>?
            </p>
            <div className="catalog-admin__modal-actions">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setPublishTarget(null)}
              >
                Cancelar
              </Button>
              <Button type="button" loading={saving} onClick={confirmPublish}>
                Confirmar
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="catalog-admin__modal" role="dialog" aria-modal="true">
          <div className="catalog-admin__modal-panel">
            <h3>Eliminar servicio</h3>
            <p>
              El servicio se ocultará del sitio (borrado lógico). ¿Eliminar{" "}
              <strong>{deleteTarget.name}</strong>?
            </p>
            <div className="catalog-admin__modal-actions">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDeleteTarget(null)}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                variant="danger"
                loading={saving}
                onClick={confirmDelete}
              >
                Eliminar
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default ServicesPage;
