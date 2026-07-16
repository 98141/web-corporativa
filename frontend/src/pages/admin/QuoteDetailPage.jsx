import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Button from "../../components/common/Button/Button";
import Select from "../../components/common/Select/Select";
import Textarea from "../../components/common/Textarea/Textarea";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../services/api";
import {
  addQuoteNoteRequest,
  assignQuoteRequest,
  downloadQuoteAttachmentRequest,
  getQuoteByIdRequest,
  updateQuoteStatusRequest,
} from "../../services/quotes.service";
import { listAssigneesRequest } from "../../services/users.service";
import {
  FORMULA_LABELS,
  QUOTE_STATUS_LABELS,
  QUOTE_STATUSES,
  formatQuoteDate,
  getStatusBadgeClass,
} from "../../utils/quoteLabels";
import "./QuoteDetailPage.css";

function QuoteDetailPage({ onStatsChange }) {
  const { id } = useParams();
  const { hasRole } = useAuth();
  const { showSuccess, showError } = useToast();
  const canAssign = hasRole("admin", "superadmin");

  const [quote, setQuote] = useState(null);
  const [status, setStatus] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [assignees, setAssignees] = useState([]);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadQuote() {
      try {
        const response = await getQuoteByIdRequest(id);
        if (!cancelled) {
          setQuote(response.data);
          setStatus(response.data.status);
          setAssigneeId(response.data.assignedTo?._id || "");
        }
      } catch (error) {
        if (!cancelled) {
          showError(getErrorMessage(error, "No fue posible cargar la solicitud"));
        }
      }
    }

    loadQuote();
    return () => {
      cancelled = true;
    };
  }, [id, showError]);

  useEffect(() => {
    if (!canAssign) return undefined;
    let cancelled = false;

    async function loadAssignees() {
      try {
        const response = await listAssigneesRequest({ skipLoading: true });
        if (!cancelled) setAssignees(response.data || []);
      } catch {
        // no bloqueante
      }
    }

    loadAssignees();
    return () => {
      cancelled = true;
    };
  }, [canAssign]);

  async function refreshStats() {
    try {
      const { getQuoteStatsRequest } = await import("../../services/quotes.service");
      const response = await getQuoteStatsRequest({ skipLoading: true });
      onStatsChange?.(response.data);
    } catch {
      // silencioso
    }
  }

  async function handleStatusUpdate() {
    if (!quote) return;

    if (
      (status === "rechazada" || status === "cerrada") &&
      status !== quote.status
    ) {
      const ok = window.confirm(
        `¿Confirmas cambiar el estado a "${QUOTE_STATUS_LABELS[status]}"?`
      );
      if (!ok) return;
    }

    setSaving(true);
    try {
      const response = await updateQuoteStatusRequest(quote._id, status);
      setQuote(response.data);
      setStatus(response.data.status);
      showSuccess("Guardado correctamente");
      await refreshStats();
    } catch (error) {
      showError(getErrorMessage(error, "No fue posible actualizar el estado"));
    } finally {
      setSaving(false);
    }
  }

  async function handleAssign() {
    if (!quote || !assigneeId) return;
    setSaving(true);
    try {
      const response = await assignQuoteRequest(quote._id, assigneeId);
      setQuote(response.data);
      setAssigneeId(response.data.assignedTo?._id || "");
      showSuccess("Guardado correctamente");
    } catch (error) {
      showError(getErrorMessage(error, "No fue posible asignar la solicitud"));
    } finally {
      setSaving(false);
    }
  }

  async function handleAddNote() {
    if (!quote || !note.trim()) return;
    setSaving(true);
    try {
      const response = await addQuoteNoteRequest(quote._id, note.trim());
      setQuote(response.data);
      setNote("");
      showSuccess("Guardado correctamente");
    } catch (error) {
      showError(getErrorMessage(error, "No fue posible agregar la nota"));
    } finally {
      setSaving(false);
    }
  }

  if (!quote) {
    return (
      <section className="quote-detail">
        <p>Cargando solicitud...</p>
      </section>
    );
  }

  return (
    <section className="quote-detail">
      <div className="quote-detail__top">
        <div>
          <Link to="/admin/solicitudes" className="quote-detail__back">
            ← Volver a la bandeja
          </Link>
          <h2>{quote.contact.company}</h2>
          <p>
            <span className={getStatusBadgeClass(quote.status)}>
              {QUOTE_STATUS_LABELS[quote.status]}
            </span>
            <span className="quote-detail__meta">
              Recibida el {formatQuoteDate(quote.createdAt)}
            </span>
          </p>
        </div>
      </div>

      <div className="quote-detail__layout">
        <div className="quote-detail__main">
          <article className="quote-detail__card">
            <h3>Datos de contacto</h3>
            <dl>
              <div>
                <dt>Nombre</dt>
                <dd>{quote.contact.name}</dd>
              </div>
              <div>
                <dt>Empresa</dt>
                <dd>{quote.contact.company}</dd>
              </div>
              <div>
                <dt>Correo</dt>
                <dd>{quote.contact.email}</dd>
              </div>
              <div>
                <dt>Teléfono</dt>
                <dd>{quote.contact.phone}</dd>
              </div>
              <div>
                <dt>Ciudad</dt>
                <dd>{quote.contact.city || "—"}</dd>
              </div>
              <div>
                <dt>País</dt>
                <dd>{quote.contact.country || "—"}</dd>
              </div>
            </dl>
          </article>

          <article className="quote-detail__card">
            <h3>Datos del proyecto</h3>
            <dl>
              <div>
                <dt>Categoría</dt>
                <dd>{quote.project.category?.name || "—"}</dd>
              </div>
              <div>
                <dt>Producto</dt>
                <dd>{quote.project.product?.name || "Sin producto"}</dd>
              </div>
              <div>
                <dt>Origen de fórmula</dt>
                <dd>
                  {FORMULA_LABELS[quote.project.formulaSource] ||
                    quote.project.formulaSource}
                </dd>
              </div>
              <div>
                <dt>Cantidad estimada</dt>
                <dd>{quote.project.estimatedQty || "—"}</dd>
              </div>
              <div>
                <dt>Presentación</dt>
                <dd>{quote.project.presentation || "—"}</dd>
              </div>
              <div>
                <dt>Tipo de envase</dt>
                <dd>{quote.project.packagingType || "—"}</dd>
              </div>
              <div>
                <dt>Diseño de marca</dt>
                <dd>
                  {quote.project.hasBrandDesign === true
                    ? "Sí"
                    : quote.project.hasBrandDesign === false
                      ? "No"
                      : "—"}
                </dd>
              </div>
              <div>
                <dt>Fecha de lanzamiento</dt>
                <dd>
                  {quote.project.launchDate
                    ? new Date(quote.project.launchDate).toLocaleDateString("es-CO")
                    : "—"}
                </dd>
              </div>
            </dl>
            <div className="quote-detail__description">
              <h4>Descripción</h4>
              <p>{quote.project.description}</p>
            </div>

            <div className="quote-detail__attachments">
              <h4>Adjuntos</h4>
              {quote.project.attachments?.length ? (
                <ul>
                  {quote.project.attachments.map((file, index) => (
                    <li key={`${file.path}-${index}`}>
                      <span>{file.filename}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          downloadQuoteAttachmentRequest(
                            quote._id,
                            index,
                            file.filename
                          ).catch((error) =>
                            showError(
                              getErrorMessage(error, "No fue posible descargar el adjunto")
                            )
                          )
                        }
                      >
                        Descargar
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Sin adjuntos</p>
              )}
            </div>
          </article>
        </div>

        <aside className="quote-detail__side">
          <article className="quote-detail__card">
            <h3>Estado</h3>
            <Select
              label="Nuevo estado"
              name="status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              {QUOTE_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {QUOTE_STATUS_LABELS[item]}
                </option>
              ))}
            </Select>
            <Button
              type="button"
              loading={saving}
              onClick={handleStatusUpdate}
              disabled={status === quote.status}
            >
              Actualizar estado
            </Button>
          </article>

          {canAssign ? (
            <article className="quote-detail__card">
              <h3>Responsable</h3>
              <Select
                label="Asignar a"
                name="assignedTo"
                value={assigneeId}
                onChange={(event) => setAssigneeId(event.target.value)}
              >
                <option value="">Selecciona un usuario</option>
                {assignees.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.name}
                  </option>
                ))}
              </Select>
              <Button
                type="button"
                variant="secondary"
                loading={saving}
                disabled={!assigneeId}
                onClick={handleAssign}
              >
                Asignar responsable
              </Button>
            </article>
          ) : null}

          <article className="quote-detail__card">
            <h3>Historial</h3>
            <ul className="quote-detail__timeline">
              {(quote.history || []).slice().reverse().map((entry, index) => (
                <li key={`${entry.status}-${entry.date}-${index}`}>
                  <strong>{QUOTE_STATUS_LABELS[entry.status] || entry.status}</strong>
                  <span>
                    {entry.changedBy?.name || "Sistema"} · {formatQuoteDate(entry.date)}
                  </span>
                </li>
              ))}
            </ul>
          </article>

          <article className="quote-detail__card">
            <h3>Notas internas</h3>
            <ul className="quote-detail__notes">
              {(quote.internalNotes || []).length === 0 ? (
                <li className="quote-detail__notes-empty">Sin notas todavía</li>
              ) : (
                quote.internalNotes
                  .slice()
                  .reverse()
                  .map((item, index) => (
                    <li key={`${item.date}-${index}`}>
                      <p>{item.text}</p>
                      <span>
                        {item.author?.name || "Usuario"} · {formatQuoteDate(item.date)}
                      </span>
                    </li>
                  ))
              )}
            </ul>
            <Textarea
              label="Nueva nota"
              name="note"
              value={note}
              maxLength={1000}
              onChange={(event) => setNote(event.target.value)}
            />
            <Button type="button" loading={saving} onClick={handleAddNote}>
              Agregar nota
            </Button>
          </article>
        </aside>
      </div>
    </section>
  );
}

export default QuoteDetailPage;
