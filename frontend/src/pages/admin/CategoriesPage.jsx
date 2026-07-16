import { useEffect, useMemo, useState } from "react";
import Button from "../../components/common/Button/Button";
import Input from "../../components/common/Input/Input";
import Textarea from "../../components/common/Textarea/Textarea";
import ImageUploader from "../../components/admin/ImageUploader/ImageUploader";
import { useToast } from "../../context/ToastContext";
import {
  createCategoryRequest,
  listCategoriesAllRequest,
  updateCategoryActiveRequest,
  updateCategoryOrderRequest,
  updateCategoryRequest,
} from "../../services/categories.service";
import { listProductsAllRequest } from "../../services/products.service";
import { getErrorFields } from "../../utils/formErrors";
import { resolveMediaUrl, toThumbPath } from "../../utils/mediaUrl";
import "./catalogAdmin.css";

const EMPTY_FORM = {
  name: "",
  description: "",
  image: "",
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

function CategoriesPage() {
  const { showSuccess } = useToast();
  const [categories, setCategories] = useState([]);
  const [productCounts, setProductCounts] = useState({});
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const seoCount = form.seoDescription.length;

  const rows = useMemo(() => sortByOrder(categories), [categories]);

  async function loadData() {
    try {
      const [categoriesResponse, productsResponse] = await Promise.all([
        listCategoriesAllRequest(),
        listProductsAllRequest(),
      ]);

      setCategories(sortByOrder(categoriesResponse.data || []));

      const counts = {};
      (productsResponse.data || []).forEach((product) => {
        const categoryId =
          product.category?._id || product.category || null;
        if (!categoryId) {
          return;
        }
        const key = String(categoryId);
        counts[key] = (counts[key] || 0) + 1;
      });
      setProductCounts(counts);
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

  function openEdit(category) {
    setEditing(category);
    setForm({
      name: category.name || "",
      description: category.description || "",
      image: category.image || "",
      seoTitle: category.seo?.title || "",
      seoDescription: category.seo?.description || "",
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
      image: form.image || "",
      seo: {
        title: form.seoTitle.trim(),
        description: form.seoDescription.trim().slice(0, 160),
      },
    };

    setSaving(true);
    try {
      const response = editing
        ? await updateCategoryRequest(editing._id, payload)
        : await createCategoryRequest(payload);

      setCategories((current) => upsertById(current, response.data));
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

  async function handleMove(category, direction) {
    setSaving(true);
    try {
      const response = await updateCategoryOrderRequest(category._id, direction);
      setCategories((current) =>
        moveLocal(current, category._id, direction, response.data)
      );
      showSuccess("Guardado correctamente");
    } catch {
      // Toast del interceptor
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
      const response = await updateCategoryActiveRequest(
        confirmTarget._id,
        !confirmTarget.active
      );
      setCategories((current) => upsertById(current, response.data));
      showSuccess("Guardado correctamente");
      setConfirmTarget(null);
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
          <h2>Categorías</h2>
          <p>Orden y visibilidad del catálogo público de productos.</p>
        </div>
        <Button onClick={openCreate}>Nueva categoría</Button>
      </header>

      <div className="catalog-admin__table-wrap">
        {rows.length === 0 ? (
          <p className="catalog-admin__empty">Aún no hay categorías.</p>
        ) : (
          <table className="catalog-admin__table">
            <thead>
              <tr>
                <th>Orden</th>
                <th>Imagen</th>
                <th>Nombre</th>
                <th>Productos</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((category, index) => {
                const thumb = category.image
                  ? resolveMediaUrl(toThumbPath(category.image))
                  : "";

                return (
                  <tr key={category._id}>
                    <td>
                      <div className="catalog-admin__order">
                        <button
                          type="button"
                          className="catalog-admin__order-btn"
                          aria-label="Subir"
                          disabled={saving || index === 0}
                          onClick={() => handleMove(category, "up")}
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          className="catalog-admin__order-btn"
                          aria-label="Bajar"
                          disabled={saving || index === rows.length - 1}
                          onClick={() => handleMove(category, "down")}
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
                            event.currentTarget.src = resolveMediaUrl(
                              category.image
                            );
                          }}
                        />
                      ) : (
                        <span className="catalog-admin__thumb catalog-admin__thumb--empty">
                          —
                        </span>
                      )}
                    </td>
                    <td>{category.name}</td>
                    <td>{productCounts[String(category._id)] || 0}</td>
                    <td>
                      <span
                        className={`catalog-admin__badge ${
                          category.active
                            ? "catalog-admin__badge--active"
                            : "catalog-admin__badge--inactive"
                        }`}
                      >
                        {category.active ? "Activa" : "Inactiva"}
                      </span>
                    </td>
                    <td>
                      <div className="catalog-admin__actions">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(category)}
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant={category.active ? "danger" : "secondary"}
                          onClick={() => setConfirmTarget(category)}
                        >
                          {category.active ? "Desactivar" : "Activar"}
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
            <h3>{editing ? "Editar categoría" : "Nueva categoría"}</h3>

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
              rows={3}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
            />

            <ImageUploader
              label="Imagen"
              value={form.image}
              onChange={(image) =>
                setForm((current) => ({ ...current, image }))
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

      {confirmTarget ? (
        <div className="catalog-admin__modal" role="dialog" aria-modal="true">
          <div className="catalog-admin__modal-panel">
            <h3>
              {confirmTarget.active ? "Desactivar categoría" : "Activar categoría"}
            </h3>
            {confirmTarget.active ? (
              <p>
                Los productos de esta categoría dejarán de mostrarse en el sitio.
                ¿Confirmas desactivar <strong>{confirmTarget.name}</strong>?
              </p>
            ) : (
              <p>
                ¿Confirmas activar <strong>{confirmTarget.name}</strong>?
              </p>
            )}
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

export default CategoriesPage;
