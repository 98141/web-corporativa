import { useEffect, useMemo, useState } from "react";
import Button from "../../components/common/Button/Button";
import Input from "../../components/common/Input/Input";
import Textarea from "../../components/common/Textarea/Textarea";
import { useToast } from "../../context/ToastContext";
import {
  createFaqRequest,
  deleteFaqRequest,
  listFaqsAllRequest,
  updateFaqOrderRequest,
  updateFaqPublishRequest,
  updateFaqRequest,
} from "../../services/content.service";
import { getErrorFields } from "../../utils/formErrors";
import "./catalogAdmin.css";
import "./contentAdmin.css";

const EMPTY_FORM = {
  question: "",
  answer: "",
};

function sortByOrder(list) {
  return [...list].sort((a, b) => {
    const orderDiff = (a.order ?? 0) - (b.order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a.question || "").localeCompare(String(b.question || ""), "es");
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

function FaqsPage() {
  const { showSuccess } = useToast();
  const [faqs, setFaqs] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const rows = useMemo(() => sortByOrder(faqs), [faqs]);

  async function loadData() {
    try {
      const response = await listFaqsAllRequest();
      setFaqs(sortByOrder(response.data || []));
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

  function openEdit(faq) {
    setEditing(faq);
    setForm({
      question: faq.question || "",
      answer: faq.answer || "",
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
    if (!form.question.trim()) next.question = "La pregunta es obligatoria";
    if (!form.answer.trim()) next.answer = "La respuesta es obligatoria";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      question: form.question.trim(),
      answer: form.answer.trim(),
    };

    setSaving(true);
    try {
      const response = editing
        ? await updateFaqRequest(editing._id, payload)
        : await createFaqRequest({
            ...payload,
            order: rows.length,
            published: true,
          });
      setFaqs((current) => upsertById(current, response.data));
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

  async function handleMove(faq, direction) {
    setSaving(true);
    try {
      const response = await updateFaqOrderRequest(faq._id, direction);
      setFaqs((current) =>
        moveLocal(current, faq._id, direction, response.data)
      );
      showSuccess("Guardado correctamente");
    } catch {
      // Toast del interceptor
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(faq) {
    setSaving(true);
    try {
      const response = await updateFaqPublishRequest(faq._id, !faq.published);
      setFaqs((current) => upsertById(current, response.data));
      showSuccess("Guardado correctamente");
    } catch {
      // Toast del interceptor
    } finally {
      setSaving(false);
    }
  }

  async function handleUnpublish(faq) {
    setSaving(true);
    try {
      const response = await deleteFaqRequest(faq._id);
      setFaqs((current) => upsertById(current, response.data));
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
          <h2>Preguntas frecuentes</h2>
          <p>CRUD con orden y publicación para la página pública de FAQs.</p>
        </div>
        <Button onClick={openCreate}>Nueva pregunta</Button>
      </header>

      <div className="catalog-admin__table-wrap">
        {rows.length === 0 ? (
          <p className="catalog-admin__empty">Aún no hay preguntas.</p>
        ) : (
          <table className="catalog-admin__table">
            <thead>
              <tr>
                <th>Orden</th>
                <th>Pregunta</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((faq, index) => (
                <tr key={faq._id}>
                  <td>
                    <div className="catalog-admin__order">
                      <button
                        type="button"
                        className="catalog-admin__order-btn"
                        aria-label="Subir"
                        disabled={saving || index === 0}
                        onClick={() => handleMove(faq, "up")}
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        className="catalog-admin__order-btn"
                        aria-label="Bajar"
                        disabled={saving || index === rows.length - 1}
                        onClick={() => handleMove(faq, "down")}
                      >
                        ▼
                      </button>
                    </div>
                  </td>
                  <td>
                    <strong>{faq.question}</strong>
                  </td>
                  <td>
                    <span
                      className={`catalog-admin__badge ${
                        faq.published
                          ? "catalog-admin__badge--published"
                          : "catalog-admin__badge--draft"
                      }`}
                    >
                      {faq.published ? "Publicada" : "Borrador"}
                    </span>
                  </td>
                  <td>
                    <div className="catalog-admin__actions">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(faq)}
                      >
                        Editar
                      </Button>
                      <Button
                        size="sm"
                        variant={faq.published ? "danger" : "secondary"}
                        disabled={saving}
                        onClick={() =>
                          faq.published
                            ? handleUnpublish(faq)
                            : handleTogglePublish(faq)
                        }
                      >
                        {faq.published ? "Despublicar" : "Publicar"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {formOpen ? (
        <div className="catalog-admin__modal" role="dialog" aria-modal="true">
          <form className="catalog-admin__modal-panel" onSubmit={handleSubmit}>
            <h3>{editing ? "Editar pregunta" : "Nueva pregunta"}</h3>

            <Input
              label="Pregunta *"
              name="question"
              value={form.question}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  question: event.target.value,
                }))
              }
              error={errors.question}
              required
            />

            <Textarea
              label="Respuesta *"
              name="answer"
              rows={5}
              value={form.answer}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  answer: event.target.value,
                }))
              }
              error={errors.answer}
              required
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

export default FaqsPage;
