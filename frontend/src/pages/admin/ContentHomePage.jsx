import { useCallback, useEffect, useState } from "react";
import Button from "../../components/common/Button/Button";
import Input from "../../components/common/Input/Input";
import Textarea from "../../components/common/Textarea/Textarea";
import ImageUploader from "../../components/admin/ImageUploader/ImageUploader";
import { useToast } from "../../context/ToastContext";
import {
  listContentRequest,
  upsertContentRequest,
} from "../../services/content.service";
import { getErrorFields } from "../../utils/formErrors";
import "./contentAdmin.css";

function readValue(map, key) {
  return map?.[key]?.value ?? map?.[key]?.image ?? "";
}

function readImage(map, key) {
  return map?.[key]?.image || map?.[key]?.value || "";
}

const SECTIONS = [
  {
    id: "hero",
    title: "Hero",
    keys: [
      { key: "home.hero.title", label: "Título", kind: "text" },
      { key: "home.hero.subtitle", label: "Subtítulo", kind: "textarea" },
      { key: "home.hero.ctaText", label: "Texto del CTA", kind: "text" },
      { key: "home.hero.image", label: "Imagen", kind: "image" },
    ],
  },
  {
    id: "benefits",
    title: "Beneficios",
    keys: [
      { key: "home.benefits.title", label: "Título de sección", kind: "text" },
      { key: "home.benefits.1.title", label: "Beneficio 1 — título", kind: "text" },
      { key: "home.benefits.1.text", label: "Beneficio 1 — texto", kind: "textarea" },
      { key: "home.benefits.2.title", label: "Beneficio 2 — título", kind: "text" },
      { key: "home.benefits.2.text", label: "Beneficio 2 — texto", kind: "textarea" },
      { key: "home.benefits.3.title", label: "Beneficio 3 — título", kind: "text" },
      { key: "home.benefits.3.text", label: "Beneficio 3 — texto", kind: "textarea" },
      { key: "home.benefits.4.title", label: "Beneficio 4 — título", kind: "text" },
      { key: "home.benefits.4.text", label: "Beneficio 4 — texto", kind: "textarea" },
    ],
  },
  {
    id: "infra",
    title: "Infraestructura",
    keys: [
      { key: "home.infra.title", label: "Título", kind: "text" },
      { key: "home.infra.text", label: "Texto", kind: "textarea" },
      { key: "home.infra.image", label: "Imagen", kind: "image" },
    ],
  },
  {
    id: "cta",
    title: "CTA final",
    keys: [
      { key: "home.cta.title", label: "Título", kind: "text" },
      { key: "home.cta.text", label: "Texto", kind: "textarea" },
    ],
  },
];

function ContentHomePage() {
  const { showSuccess } = useToast();
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listContentRequest("home.");
      const next = {};
      SECTIONS.forEach((section) => {
        section.keys.forEach((field) => {
          next[field.key] =
            field.kind === "image"
              ? readImage(response.data, field.key)
              : readValue(response.data, field.key);
        });
      });
      setValues(next);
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
        const payload =
          field.kind === "image"
            ? { type: "image", image: values[field.key] || "", value: "" }
            : { type: "text", value: values[field.key] || "" };
        await upsertContentRequest(field.key, payload);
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

  if (loading) {
    return (
      <section className="content-admin">
        <p className="content-admin__hint">Cargando contenido de inicio…</p>
      </section>
    );
  }

  return (
    <section className="content-admin">
      <header className="content-admin__header">
        <div>
          <h2>Inicio</h2>
          <p>Edita los textos e imágenes de la página de inicio por sección.</p>
        </div>
      </header>

      {SECTIONS.map((section) => (
        <form
          key={section.id}
          className="content-admin__section"
          onSubmit={(event) => {
            event.preventDefault();
            saveSection(section);
          }}
        >
          <h3>{section.title}</h3>
          {section.keys.map((field) => {
            if (field.kind === "image") {
              return (
                <ImageUploader
                  key={field.key}
                  label={field.label}
                  value={values[field.key] || ""}
                  onChange={(image) => updateField(field.key, image)}
                />
              );
            }

            if (field.kind === "textarea") {
              return (
                <Textarea
                  key={field.key}
                  label={field.label}
                  name={field.key}
                  rows={4}
                  value={values[field.key] || ""}
                  onChange={(event) => updateField(field.key, event.target.value)}
                  error={errors[field.key]}
                />
              );
            }

            return (
              <Input
                key={field.key}
                label={field.label}
                name={field.key}
                value={values[field.key] || ""}
                onChange={(event) => updateField(field.key, event.target.value)}
                error={errors[field.key]}
              />
            );
          })}
          <div className="content-admin__section-actions">
            <Button type="submit" loading={savingId === section.id}>
              Guardar sección
            </Button>
          </div>
        </form>
      ))}
    </section>
  );
}

export default ContentHomePage;
