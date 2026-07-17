import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Button from "../../components/common/Button/Button";
import Select from "../../components/common/Select/Select";
import Textarea from "../../components/common/Textarea/Textarea";
import ConfirmModal from "../../components/ui/ConfirmModal/ConfirmModal";
import AttachmentViewer from "../../components/ui/AttachmentViewer/AttachmentViewer";
import UserAvatar from "../../components/ui/UserAvatar/UserAvatar";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../services/api";
import {
  addQuoteNoteRequest,
  assignQuoteRequest,
  downloadQuoteAttachmentRequest,
  getQuoteByIdRequest,
  updateQuoteStatusRequest,
  viewQuoteAttachmentRequest,
} from "../../services/quotes.service";
import { listAssigneesRequest } from "../../services/users.service";
import {
  FORMULA_LABELS,
  QUOTE_STATUS_LABELS,
  formatQuoteDate,
  getStatusBadgeClass,
} from "../../utils/quoteLabels";
import {
  getQuotePresentationLabels,
  getQuoteRequestedItems,
} from "../../utils/quoteProject";
import {
  getQuoteTransitions,
  isTerminalQuoteStatus,
} from "../../config/quoteFlow";
import "./QuoteDetailPage.css";

function QuoteDetailPage({ onStatsChange }) {
  const { id } = useParams();
  const { hasRole } = useAuth();
  const { showSuccess, showError } = useToast();
  const canAssign = hasRole("admin", "superadmin");

  const [quote, setQuote] = useState(null);
  const [status, setStatus] = useState("");
  const [statusComment, setStatusComment] = useState("");
  const [statusError, setStatusError] = useState("");
  const [confirmTerminal, setConfirmTerminal] = useState(false);
  const [attachmentUrls, setAttachmentUrls] = useState({});
  const [viewerIndex, setViewerIndex] = useState(null);
  const [assigneeId, setAssigneeId] = useState("");
  const [assignees, setAssignees] = useState([]);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const attachments = quote?.project?.attachments;

  useEffect(() => {
    let cancelled = false;

    async function loadQuote() {
      try {
        const response = await getQuoteByIdRequest(id);
        if (!cancelled) {
          setQuote(response.data);
          setStatus("");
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
    if (!quote?._id) {
      return undefined;
    }

    let cancelled = false;
    const createdUrls = [];

    async function loadImagePreviews() {
      const images = (attachments || [])
        .map((file, index) => ({ file, index }))
        .filter(({ file }) => /^image\/(jpeg|png|webp)$/i.test(file.mimetype || ""));

      const entries = await Promise.all(
        images.map(async ({ index }) => {
          try {
            const blob = await viewQuoteAttachmentRequest(quote._id, index);
            const url = window.URL.createObjectURL(blob);
            createdUrls.push(url);
            return [index, url];
          } catch {
            return [index, ""];
          }
        })
      );

      if (!cancelled) {
        setAttachmentUrls(Object.fromEntries(entries));
      }
    }

    loadImagePreviews();
    return () => {
      cancelled = true;
      createdUrls.forEach((url) => window.URL.revokeObjectURL(url));
    };
  }, [quote?._id, attachments]);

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

  async function performStatusUpdate() {
    setSaving(true);
    try {
      const response = await updateQuoteStatusRequest(
        quote._id,
        status,
        statusComment.trim()
      );
      setQuote(response.data);
      setStatus("");
      setStatusComment("");
      setStatusError("");
      setConfirmTerminal(false);
      showSuccess("Guardado correctamente");
      await refreshStats();
    } catch (error) {
      showError(getErrorMessage(error, "No fue posible actualizar el estado"));
    } finally {
      setSaving(false);
    }
  }

  function handleStatusUpdate() {
    if (!quote || !status) {
      return;
    }

    const comment = statusComment.trim();
    if (comment.length < 5) {
      setStatusError("Escribe un comentario de al menos 5 caracteres");
      return;
    }
    setStatusError("");

    if (isTerminalQuoteStatus(status)) {
      setConfirmTerminal(true);
      return;
    }

    performStatusUpdate();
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

  const validTransitions = getQuoteTransitions(quote);
  const terminal = quote.isTerminal || isTerminalQuoteStatus(quote.status);
  const viewerFile =
    viewerIndex === null ? null : quote.project.attachments?.[viewerIndex];
  const requestedItems = getQuoteRequestedItems(quote);
  const presentationLabels = getQuotePresentationLabels(quote);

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
            <h3>Productos solicitados</h3>
            <div className="quote-detail__requested-items">
              {requestedItems.map((item, index) => (
                <div
                  key={item.category?._id || `${item.category?.name}-${index}`}
                  className="quote-detail__requested-item"
                >
                  <strong>{item.category?.name || "Sin categoría"}</strong>
                  <div className="quote-detail__chips">
                    {(item.products || []).length ? (
                      item.products.map((product) => (
                        <span key={product._id || product.name}>
                          {product.name}
                        </span>
                      ))
                    ) : (
                      <span>Sin producto específico</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="quote-detail__card">
            <h3>Datos del proyecto</h3>
            <dl>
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
                <dt>Presentaciones</dt>
                <dd className="quote-detail__chips">
                  {presentationLabels.length
                    ? presentationLabels.map((label) => (
                        <span key={label}>{label}</span>
                      ))
                    : "—"}
                </dd>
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
                  {quote.project.attachments.map((file, index) => {
                    const isImage = /^image\/(jpeg|png|webp)$/i.test(
                      file.mimetype || ""
                    );
                    const isPdf = file.mimetype === "application/pdf";
                    return (
                    <li key={`${file.path}-${index}`}>
                      {isImage && attachmentUrls[index] ? (
                        <button
                          type="button"
                          className="quote-detail__attachment-thumb"
                          onClick={() => setViewerIndex(index)}
                          aria-label={`Ver ${file.filename}`}
                        >
                          <img src={attachmentUrls[index]} alt="" />
                          <span>{file.filename}</span>
                        </button>
                      ) : (
                        <span className="quote-detail__attachment-file">
                          <span aria-hidden="true">{isPdf ? "📄" : "📎"}</span>
                          <span>{file.filename}</span>
                          {isPdf ? (
                            <small>Archivo externo: ábrelo con precaución</small>
                          ) : null}
                        </span>
                      )}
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
                    );
                  })}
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
            {terminal ? (
              <p className="quote-detail__terminal">
                {quote.status === "aprobada"
                  ? "Venta aprobada: el proceso comercial quedó finalizado."
                  : "Estado terminal: no admite más cambios."}
              </p>
            ) : (
              <>
                <Select
                  label="Nuevo estado"
                  name="status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  <option value="">Selecciona una transición</option>
                  {validTransitions.map((item) => (
                    <option key={item} value={item}>
                      {QUOTE_STATUS_LABELS[item]}
                    </option>
                  ))}
                </Select>
                <Textarea
                  label="Comentario del cambio"
                  name="statusComment"
                  value={statusComment}
                  maxLength={500}
                  error={statusError}
                  onChange={(event) => {
                    setStatusComment(event.target.value);
                    if (statusError) setStatusError("");
                  }}
                />
                <Button
                  type="button"
                  loading={saving}
                  onClick={handleStatusUpdate}
                  disabled={!status}
                >
                  Actualizar estado
                </Button>
              </>
            )}
          </article>

          <article className="quote-detail__card">
            <h3>Responsable</h3>
            {quote.assignedTo ? (
              <div className="quote-detail__user">
                <UserAvatar user={quote.assignedTo} size="sm" />
                <span>{quote.assignedTo.name}</span>
              </div>
            ) : (
              <p>Sin responsable asignado.</p>
            )}
            {canAssign ? (
              <>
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
              </>
            ) : null}
          </article>

          <article className="quote-detail__card">
            <h3>Historial</h3>
            <ul className="quote-detail__timeline">
              {(quote.history || []).slice().reverse().map((entry, index) => (
                <li key={`${entry.status}-${entry.date}-${index}`}>
                  <strong>{QUOTE_STATUS_LABELS[entry.status] || entry.status}</strong>
                  <span className="quote-detail__timeline-author">
                    {entry.changedBy ? (
                      <UserAvatar user={entry.changedBy} size="sm" />
                    ) : null}
                    {entry.changedBy?.name || "Sistema"} ·{" "}
                    {formatQuoteDate(entry.date)}
                  </span>
                  {entry.comment ? <p>{entry.comment}</p> : null}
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
      <ConfirmModal
        open={confirmTerminal}
        title={`Cambiar a ${QUOTE_STATUS_LABELS[status] || status}`}
        message={
          status === "aprobada"
            ? "Esta acción confirma que la venta se concretó. El estado quedará finalizado y no se podrá modificar."
            : status === "cerrada"
              ? "Esta acción cierra o cancela la oportunidad sin venta. El estado no se podrá modificar."
              : "Esta acción rechaza la oportunidad de forma definitiva y no se podrá modificar."
        }
        variant={status === "aprobada" ? "normal" : "danger"}
        confirmText={
          status === "aprobada"
            ? "Sí, aprobar venta"
            : status === "rechazada"
              ? "Sí, rechazar"
              : "Sí, cerrar"
        }
        loading={saving}
        onCancel={() => setConfirmTerminal(false)}
        onConfirm={performStatusUpdate}
      />
      <AttachmentViewer
        open={viewerIndex !== null}
        src={viewerIndex === null ? "" : attachmentUrls[viewerIndex]}
        filename={viewerFile?.filename}
        onClose={() => setViewerIndex(null)}
        onDownload={() =>
          downloadQuoteAttachmentRequest(
            quote._id,
            viewerIndex,
            viewerFile?.filename
          ).catch((error) =>
            showError(
              getErrorMessage(error, "No fue posible descargar el adjunto")
            )
          )
        }
      />
    </section>
  );
}

export default QuoteDetailPage;
