import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "../../components/common/Button/Button";
import Input from "../../components/common/Input/Input";
import Select from "../../components/common/Select/Select";
import ConfirmModal from "../../components/ui/ConfirmModal/ConfirmModal";
import RichTextEditor from "../../components/ui/RichTextEditor/RichTextEditor";
import ImageUploader from "../../components/admin/ImageUploader/ImageUploader";
import RichText from "../../components/content/RichText";
import { useToast } from "../../context/ToastContext";
import {
  createAboutSectionRequest,
  deleteAboutSectionRequest,
  listAboutSectionsAllRequest,
  updateAboutSectionActiveRequest,
  updateAboutSectionOrderRequest,
  updateAboutSectionRequest,
} from "../../services/aboutSections.service";
import {
  listContentRequest,
  upsertContentRequest,
} from "../../services/content.service";
import { getErrorFields } from "../../utils/formErrors";
import { resolveMediaUrl, toThumbPath } from "../../utils/mediaUrl";
import { deleteImageRequest } from "../../services/uploads.service";
import "./contentAdmin.css";

const GALLERY_SLOTS = 8;
const EMPTY_FORM = {
  title: "",
  subtitle: "",
  content: "",
  image: "",
  style: "texto",
  active: true,
};

const STYLE_LABELS = {
  imagen: "Imagen + texto",
  tarjeta: "Tarjeta",
  texto: "Texto",
};

function readImage(map, key) {
  return map?.[key]?.image || map?.[key]?.value || "";
}

function galleryKey(index) {
  return `nosotros.galeria.${index + 1}`;
}

function ContentAboutPage() {
  const { showSuccess } = useToast();
  const [sections, setSections] = useState([]);
  const [gallery, setGallery] = useState(Array(GALLERY_SLOTS).fill(""));
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [pendingUpload, setPendingUpload] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const rows = useMemo(
    () =>
      [...sections].sort(
        (a, b) =>
          (a.order ?? 0) - (b.order ?? 0) ||
          String(a.title).localeCompare(String(b.title), "es")
      ),
    [sections]
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sectionsResponse, contentResponse] = await Promise.all([
        listAboutSectionsAllRequest(),
        listContentRequest("nosotros.galeria."),
      ]);
      setSections(sectionsResponse.data || []);
      setGallery(
        Array.from({ length: GALLERY_SLOTS }, (_, index) =>
          readImage(contentResponse.data, galleryKey(index))
        )
      );
    } catch {
      // El interceptor informa el error.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  }

  function openEdit(section) {
    setEditing(section);
    setForm({
      title: section.title || "",
      subtitle: section.subtitle || "",
      content: section.content || "",
      image: section.image || "",
      style: section.image ? "imagen" : section.style || "texto",
      active: Boolean(section.active),
    });
    setErrors({});
    setFormOpen(true);
  }

  function closeForm() {
    if (savingId) return;
    setFormOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
  }

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function updateSectionImage(image) {
    setForm((current) => ({
      ...current,
      image: image || "",
      style: image ? "imagen" : current.style === "imagen" ? "texto" : current.style,
    }));
  }

  async function saveSection(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setErrors({ title: "El título es obligatorio" });
      return;
    }

    setSavingId(editing?._id || "new");
    try {
      const payload = {
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        content: form.content,
        image: form.image,
        style: form.image ? "imagen" : form.style,
        active: form.active,
      };
      if (editing) {
        await updateAboutSectionRequest(editing._id, payload);
      } else {
        await createAboutSectionRequest(payload);
      }
      showSuccess(editing ? "Sección actualizada" : "Sección creada");
      setFormOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      setErrors({});
      await load();
    } catch (error) {
      const fields = getErrorFields(error);
      if (fields) setErrors(fields);
    } finally {
      setSavingId("");
    }
  }

  async function moveSection(section, direction) {
    setSavingId(section._id);
    try {
      await updateAboutSectionOrderRequest(section._id, direction);
      await load();
      showSuccess("Orden actualizado");
    } finally {
      setSavingId("");
    }
  }

  async function toggleSection(section) {
    setSavingId(section._id);
    try {
      await updateAboutSectionActiveRequest(section._id, !section.active);
      await load();
      showSuccess(section.active ? "Sección desactivada" : "Sección activada");
    } finally {
      setSavingId("");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSavingId(deleteTarget._id);
    try {
      await deleteAboutSectionRequest(deleteTarget._id);
      setDeleteTarget(null);
      await load();
      showSuccess("Sección eliminada");
    } finally {
      setSavingId("");
    }
  }

  async function saveGallery() {
    setSavingId("gallery");
    try {
      for (let index = 0; index < GALLERY_SLOTS; index += 1) {
        await upsertContentRequest(galleryKey(index), {
          type: "image",
          image: gallery[index] || "",
          value: "",
        });
      }
      showSuccess("Galería guardada correctamente");
    } finally {
      setSavingId("");
    }
  }

  function moveGallery(index, direction) {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= GALLERY_SLOTS) return;
    setGallery((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function removeGallery(index) {
    setGallery((current) => {
      const removed = current[index];
      const next = [...current];
      next[index] = "";
      if (removed) {
        deleteImageRequest(removed, { skipErrorToast: true }).catch(() => {});
      }
      return next;
    });
  }

  function handleUpload(image) {
    if (!image) {
      setPendingUpload("");
      return;
    }
    setGallery((current) => {
      const next = [...current];
      const emptyIndex = next.findIndex((item) => !item);
      if (emptyIndex >= 0) next[emptyIndex] = image;
      return next;
    });
    setPendingUpload("");
  }

  if (loading) {
    return (
      <section className="content-admin">
        <p className="content-admin__hint">Cargando contenido de Nosotros…</p>
      </section>
    );
  }

  const filledCount = gallery.filter(Boolean).length;

  return (
    <section className="content-admin">
      <header className="content-admin__header">
        <div>
          <h2>Nosotros</h2>
          <p>Gestiona las secciones dinámicas y la galería institucional.</p>
        </div>
        <Button onClick={openCreate}>Nueva sección</Button>
      </header>

      <div className="content-admin__section">
        <div className="content-admin__section-title">
          <div>
            <h3>Secciones</h3>
            <p className="content-admin__hint">
              El orden define la composición pública y la alternancia visual.
            </p>
          </div>
        </div>

        {rows.length ? (
          <ul className="content-admin__about-list">
            {rows.map((section, index) => (
              <li key={section._id} className="content-admin__about-item">
                <div className="content-admin__about-thumb">
                  {section.image ? (
                    <img
                      src={resolveMediaUrl(toThumbPath(section.image))}
                      alt=""
                      onError={(event) => {
                        event.currentTarget.src = resolveMediaUrl(section.image);
                      }}
                    />
                  ) : (
                    <span aria-hidden="true">
                      {section.style === "tarjeta" ? "▦" : "¶"}
                    </span>
                  )}
                </div>
                <div className="content-admin__about-copy">
                  <strong>{section.title}</strong>
                  <span className={`content-admin__style-badge is-${section.style}`}>
                    {STYLE_LABELS[section.style]}
                  </span>
                </div>
                <span
                  className={`content-admin__status ${
                    section.active ? "is-active" : ""
                  }`}
                >
                  {section.active ? "Activa" : "Inactiva"}
                </span>
                <div className="content-admin__about-actions">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={index === 0 || Boolean(savingId)}
                    onClick={() => moveSection(section, "up")}
                  >
                    ▲
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={index === rows.length - 1 || Boolean(savingId)}
                    onClick={() => moveSection(section, "down")}
                  >
                    ▼
                  </Button>
                  <Button type="button" size="sm" variant="secondary" onClick={() => openEdit(section)}>
                    Editar
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => toggleSection(section)}>
                    {section.active ? "Desactivar" : "Activar"}
                  </Button>
                  <Button type="button" size="sm" variant="danger" onClick={() => setDeleteTarget(section)}>
                    Eliminar
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="content-admin__hint">
            Aún no hay secciones. Ejecuta la migración o crea la primera.
          </p>
        )}
      </div>

      <form
        className="content-admin__section"
        onSubmit={(event) => {
          event.preventDefault();
          saveGallery();
        }}
      >
        <h3>Galería</h3>
        <p className="content-admin__hint">
          {filledCount}/{GALLERY_SLOTS} imágenes. Sube, quita o reordena y guarda
          la galería.
        </p>

        {filledCount < GALLERY_SLOTS ? (
          <ImageUploader
            label="Subir imagen a la galería"
            value={pendingUpload}
            onChange={handleUpload}
          />
        ) : (
          <p className="content-admin__hint">
            Galería llena. Quita una imagen para subir otra.
          </p>
        )}

        <div className="content-admin__gallery">
          <ul className="content-admin__gallery-list">
            {gallery.map((image, index) => {
              const thumb = image ? resolveMediaUrl(toThumbPath(image)) : "";
              return (
                <li key={galleryKey(index)} className="content-admin__gallery-item">
                  {image ? (
                    <>
                      <img
                        src={thumb}
                        alt=""
                        onError={(event) => {
                          event.currentTarget.src = resolveMediaUrl(image);
                        }}
                      />
                      <div className="content-admin__gallery-actions">
                        <Button type="button" size="sm" variant="ghost" disabled={index === 0} onClick={() => moveGallery(index, "up")}>
                          ▲
                        </Button>
                        <Button type="button" size="sm" variant="ghost" disabled={index === GALLERY_SLOTS - 1} onClick={() => moveGallery(index, "down")}>
                          ▼
                        </Button>
                        <Button type="button" size="sm" variant="danger" onClick={() => removeGallery(index)}>
                          Quitar
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="content-admin__gallery-item--empty">
                      Vacío {index + 1}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="content-admin__section-actions">
          <Button type="submit" loading={savingId === "gallery"}>
            Guardar galería
          </Button>
        </div>
      </form>

      {formOpen ? (
        <div className="content-admin__modal-backdrop" role="presentation" onMouseDown={closeForm}>
          <div
            className="content-admin__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-section-form-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <form onSubmit={saveSection}>
              <header className="content-admin__modal-header">
                <div>
                  <p className="content-admin__hint">
                    {editing ? "Editar sección" : "Nueva sección"}
                  </p>
                  <h3 id="about-section-form-title">
                    {editing?.title || "Crear sección"}
                  </h3>
                </div>
                <Button type="button" variant="ghost" onClick={closeForm}>
                  Cerrar
                </Button>
              </header>

              <div className="content-admin__modal-grid">
                <div className="content-admin__modal-fields">
                  <Input
                    label="Título *"
                    name="title"
                    value={form.title}
                    maxLength={160}
                    onChange={(event) => updateField("title", event.target.value)}
                    error={errors.title}
                  />
                  <Input
                    label="Subtítulo / eyebrow"
                    name="subtitle"
                    value={form.subtitle}
                    maxLength={200}
                    onChange={(event) => updateField("subtitle", event.target.value)}
                    error={errors.subtitle}
                  />
                  <RichTextEditor
                    label="Contenido"
                    value={form.content}
                    onChange={(value) => updateField("content", value)}
                    error={errors.content}
                    hint="Editor visual seguro: negrita, cursiva y listas."
                  />
                  <ImageUploader
                    label="Imagen opcional"
                    value={form.image}
                    onChange={updateSectionImage}
                  />
                  {form.image ? (
                    <p className="content-admin__hint">
                      Con imagen se mostrará como bloque imagen + texto.
                    </p>
                  ) : (
                    <Select
                      label="Estilo"
                      name="style"
                      value={form.style}
                      onChange={(event) => updateField("style", event.target.value)}
                    >
                      <option value="texto">Texto</option>
                      <option value="tarjeta">Tarjeta</option>
                    </Select>
                  )}
                  <label className="content-admin__check">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(event) => updateField("active", event.target.checked)}
                    />
                    Publicar sección
                  </label>
                </div>

                <aside className="content-admin__preview">
                  <p className="content-admin__hint">Vista previa del estilo</p>
                  <div className={`content-admin__preview-card is-${form.image ? "imagen" : form.style}`}>
                    {form.image ? (
                      <img src={resolveMediaUrl(toThumbPath(form.image))} alt="" />
                    ) : null}
                    <div>
                      {form.subtitle ? <small>{form.subtitle}</small> : null}
                      <h4>{form.title || "Título de la sección"}</h4>
                      <RichText html={form.content || "<p>Contenido de ejemplo.</p>"} />
                    </div>
                  </div>
                </aside>
              </div>

              <footer className="content-admin__modal-actions">
                <Button type="button" variant="ghost" onClick={closeForm}>
                  Cancelar
                </Button>
                <Button type="submit" loading={Boolean(savingId)}>
                  {editing ? "Guardar cambios" : "Crear sección"}
                </Button>
              </footer>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Eliminar sección"
        message={`¿Eliminar “${deleteTarget?.title || "esta sección"}”? Dejará de mostrarse en Nosotros.`}
        confirmText="Sí, eliminar"
        variant="danger"
        loading={savingId === deleteTarget?._id}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </section>
  );
}

export default ContentAboutPage;
