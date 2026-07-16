import { useCallback, useEffect, useState } from "react";
import Button from "../../components/common/Button/Button";
import Textarea from "../../components/common/Textarea/Textarea";
import ImageUploader from "../../components/admin/ImageUploader/ImageUploader";
import { useToast } from "../../context/ToastContext";
import {
  listContentRequest,
  upsertContentRequest,
} from "../../services/content.service";
import { getErrorFields } from "../../utils/formErrors";
import { resolveMediaUrl, toThumbPath } from "../../utils/mediaUrl";
import { deleteImageRequest } from "../../services/uploads.service";
import "./contentAdmin.css";

const GALLERY_SLOTS = 8;

const TEXT_SECTIONS = [
  {
    id: "intro",
    title: "Introducción",
    keys: [{ key: "nosotros.intro", label: "Introducción", kind: "richtext" }],
  },
  {
    id: "historia",
    title: "Historia",
    keys: [{ key: "nosotros.historia", label: "Historia", kind: "richtext" }],
  },
  {
    id: "mision-vision",
    title: "Misión y visión",
    keys: [
      { key: "nosotros.mision", label: "Misión", kind: "richtext" },
      { key: "nosotros.vision", label: "Visión", kind: "richtext" },
    ],
  },
  {
    id: "valores",
    title: "Valores",
    keys: [{ key: "nosotros.valores", label: "Valores", kind: "richtext" }],
  },
  {
    id: "infra-calidad",
    title: "Infraestructura y calidad",
    keys: [
      {
        key: "nosotros.infraestructura",
        label: "Infraestructura",
        kind: "richtext",
      },
      { key: "nosotros.calidad", label: "Calidad", kind: "richtext" },
    ],
  },
];

function readValue(map, key) {
  return map?.[key]?.value ?? "";
}

function readImage(map, key) {
  return map?.[key]?.image || map?.[key]?.value || "";
}

function galleryKey(index) {
  return `nosotros.galeria.${index + 1}`;
}

function ContentAboutPage() {
  const { showSuccess } = useToast();
  const [values, setValues] = useState({});
  const [gallery, setGallery] = useState(Array(GALLERY_SLOTS).fill(""));
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [pendingUpload, setPendingUpload] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listContentRequest("nosotros.");
      const next = {};
      TEXT_SECTIONS.forEach((section) => {
        section.keys.forEach((field) => {
          next[field.key] = readValue(response.data, field.key);
        });
      });
      setValues(next);

      const images = Array.from({ length: GALLERY_SLOTS }, (_, index) =>
        readImage(response.data, galleryKey(index))
      );
      setGallery(images);
      setErrors({});
    } catch {
      // Toast del interceptor
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function updateField(key, value) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  async function saveSection(section) {
    setSavingId(section.id);
    try {
      for (const field of section.keys) {
        await upsertContentRequest(field.key, {
          type: "richtext",
          value: values[field.key] || "",
        });
      }
      showSuccess("Guardado correctamente");
    } catch (error) {
      const fields = getErrorFields(error);
      if (fields) {
        setErrors((current) => ({ ...current, ...fields }));
      }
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
      showSuccess("Guardado correctamente");
    } catch (error) {
      const fields = getErrorFields(error);
      if (fields) {
        setErrors((current) => ({ ...current, ...fields }));
      }
    } finally {
      setSavingId("");
    }
  }

  function moveGallery(index, direction) {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= GALLERY_SLOTS) {
      return;
    }
    setGallery((current) => {
      const next = [...current];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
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
      if (emptyIndex === -1) {
        return next;
      }
      next[emptyIndex] = image;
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
          <p>Textos institucionales y galería de imágenes (máx. {GALLERY_SLOTS}).</p>
        </div>
      </header>

      {TEXT_SECTIONS.map((section) => (
        <form
          key={section.id}
          className="content-admin__section"
          onSubmit={(event) => {
            event.preventDefault();
            saveSection(section);
          }}
        >
          <h3>{section.title}</h3>
          {section.keys.map((field) => (
            <Textarea
              key={field.key}
              label={field.label}
              name={field.key}
              rows={6}
              value={values[field.key] || ""}
              onChange={(event) => updateField(field.key, event.target.value)}
              error={errors[field.key]}
            />
          ))}
          <p className="content-admin__hint">
            Puedes usar HTML básico (&lt;p&gt;, &lt;strong&gt;, &lt;ul&gt;…).
          </p>
          <div className="content-admin__section-actions">
            <Button type="submit" loading={savingId === section.id}>
              Guardar sección
            </Button>
          </div>
        </form>
      ))}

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
              const thumb = image
                ? resolveMediaUrl(toThumbPath(image))
                : "";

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
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={index === 0}
                          onClick={() => moveGallery(index, "up")}
                        >
                          ▲
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={index === GALLERY_SLOTS - 1}
                          onClick={() => moveGallery(index, "down")}
                        >
                          ▼
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="danger"
                          onClick={() => removeGallery(index)}
                        >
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
            Guardar sección
          </Button>
        </div>
      </form>
    </section>
  );
}

export default ContentAboutPage;
