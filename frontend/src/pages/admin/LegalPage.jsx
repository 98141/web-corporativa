import { useCallback, useEffect, useState } from "react";
import Button from "../../components/common/Button/Button";
import RichTextEditor from "../../components/ui/RichTextEditor/RichTextEditor";
import { useToast } from "../../context/ToastContext";
import {
  listContentRequest,
  upsertContentRequest,
} from "../../services/content.service";
import { getErrorFields } from "../../utils/formErrors";
import { readContentValue } from "../../utils/content";
import "./contentAdmin.css";

const DOCUMENTS = [
  {
    id: "privacidad",
    title: "Política de privacidad",
    key: "legal.privacidad",
    hint: "Plantilla basada en Ley 1581 de 2012. Incluye el aviso [REVISAR CON EL CLIENTE ANTES DE PUBLICAR] hasta validación legal.",
  },
  {
    id: "terminos",
    title: "Términos y condiciones",
    key: "legal.terminos",
    hint: "Condiciones de uso del sitio. Incluye el aviso [REVISAR CON EL CLIENTE ANTES DE PUBLICAR] hasta validación legal.",
  },
];

function LegalPage() {
  const { showSuccess } = useToast();
  const [values, setValues] = useState({ "legal.privacidad": "", "legal.terminos": "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listContentRequest("legal.");
      const next = {};
      DOCUMENTS.forEach((doc) => {
        next[doc.key] = readContentValue(response.data, doc.key);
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

  async function saveDocument(doc) {
    setSavingId(doc.id);
    try {
      await upsertContentRequest(doc.key, {
        type: "richtext",
        value: values[doc.key] || "",
      });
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
        <p className="content-admin__hint">Cargando textos legales…</p>
      </section>
    );
  }

  return (
    <section className="content-admin">
      <header className="content-admin__header">
        <div>
          <h2>Textos legales</h2>
          <p>
            Edita la política de privacidad y los términos publicados en el sitio.
            Ruta admin dedicada: <code>/admin/legales</code>.
          </p>
        </div>
      </header>

      {DOCUMENTS.map((doc) => (
        <form
          key={doc.id}
          className="content-admin__section"
          onSubmit={(event) => {
            event.preventDefault();
            saveDocument(doc);
          }}
        >
          <h3>{doc.title}</h3>
          <p className="content-admin__hint">{doc.hint}</p>
          <RichTextEditor
            label="Contenido"
            value={values[doc.key] || ""}
            onChange={(value) => updateField(doc.key, value)}
            error={errors[doc.key]}
            hint="Usa negrita, cursiva y listas. El formato se limpia de forma segura al guardar."
          />
          <div className="content-admin__section-actions">
            <Button type="submit" loading={savingId === doc.id}>
              Guardar documento
            </Button>
          </div>
        </form>
      ))}
    </section>
  );
}

export default LegalPage;
