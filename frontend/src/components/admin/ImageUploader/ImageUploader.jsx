import { useRef, useState } from "react";
import { uploadImageRequest, deleteImageRequest } from "../../../services/uploads.service";
import { getErrorMessage } from "../../../services/api";
import { formatFileSizeMb, isNetworkError } from "../../../utils/formErrors";
import { resolveMediaUrl, toThumbPath } from "../../../utils/mediaUrl";
import "./ImageUploader.css";

const ACCEPT = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
const DEFAULT_TYPES = ["image/jpeg", "image/png", "image/webp"];

function normalizeList(value, multiple) {
  if (multiple) {
    return Array.isArray(value) ? value.filter(Boolean) : [];
  }

  return value ? [value] : [];
}

function ImageUploader({
  label = "Imagen",
  value = null,
  onChange,
  multiple = false,
  maxFiles = 8,
  maxBytes = 7 * 1024 * 1024,
  acceptedTypes = DEFAULT_TYPES,
  disabled = false,
  reorderable = false,
}) {
  const inputRef = useRef(null);
  const dragIndexRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [fileIssues, setFileIssues] = useState([]);

  const urls = normalizeList(value, multiple);
  const canAdd = multiple ? urls.length < maxFiles : urls.length === 0;
  const canReorder = Boolean(multiple && reorderable && urls.length > 1);
  const maxMb = Math.round(maxBytes / (1024 * 1024));

  function emit(nextUrls) {
    if (!onChange) {
      return;
    }

    if (multiple) {
      onChange(nextUrls);
    } else {
      onChange(nextUrls[0] || "");
    }
  }

  function validateFile(file) {
    if (!file) {
      return "No se seleccionó ningún archivo. Elige una imagen e intenta de nuevo.";
    }

    const type = String(file.type || "").toLowerCase();
    if (!acceptedTypes.includes(type)) {
      return `${file.name} — formato no permitido. Usa JPG, PNG o WEBP.`;
    }

    if (file.size > maxBytes) {
      return `${file.name} — supera ${maxMb}MB (pesa ${formatFileSizeMb(file.size)}MB). Reduce su peso e intenta de nuevo.`;
    }

    return null;
  }

  async function uploadFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length || disabled || uploading) {
      return;
    }

    const slots = multiple ? Math.max(0, maxFiles - urls.length) : urls.length ? 0 : 1;
    const selected = files.slice(0, Math.max(slots, 1));
    const issues = [];
    const accepted = [];

    if (!slots) {
      issues.push(
        multiple
          ? `Máximo ${maxFiles} imágenes. Quita alguna antes de agregar más.`
          : "Ya hay una imagen cargada. Quítala antes de subir otra."
      );
      setFileIssues(issues);
      return;
    }

    selected.forEach((file) => {
      const reason = validateFile(file);
      if (reason) {
        issues.push(reason);
      } else {
        accepted.push(file);
      }
    });

    if (files.length > slots) {
      issues.push(
        `Solo se subirán ${slots} archivo${slots === 1 ? "" : "s"} (máximo alcanzado).`
      );
    }

    setFileIssues(issues);

    if (!accepted.length) {
      return;
    }

    setUploading(true);
    const uploaded = [];

    try {
      for (const file of accepted) {
        try {
          const response = await uploadImageRequest(file, {
            skipErrorToast: true,
          });
          if (response?.data?.url) {
            uploaded.push(response.data.url);
          }
        } catch (error) {
          const serverMessage = getErrorMessage(
            error,
            `${file.name} — no se pudo subir. Intenta de nuevo.`
          );
          issues.push(
            isNetworkError(error)
              ? `${file.name} — sin conexión con el servidor. Verifica tu internet e intenta de nuevo.`
              : `${file.name} — ${serverMessage}`
          );
        }
      }

      if (uploaded.length) {
        emit(multiple ? [...urls, ...uploaded] : uploaded);
      }

      setFileIssues([...issues]);
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  async function handleRemove(index) {
    if (disabled || uploading) {
      return;
    }

    const removedUrl = urls[index];
    emit(urls.filter((_, i) => i !== index));
    setFileIssues([]);

    if (!removedUrl) {
      return;
    }

    try {
      await deleteImageRequest(removedUrl, { skipErrorToast: true });
    } catch {
      // Mejor esfuerzo: no bloquear al admin si falla el borrado remoto
    }
  }

  function moveImage(index, direction) {
    if (!canReorder || disabled || uploading) {
      return;
    }

    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= urls.length) {
      return;
    }

    const next = [...urls];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    emit(next);
  }

  function onDropzoneDrop(event) {
    event.preventDefault();
    setDragging(false);
    if (disabled || !canAdd) {
      return;
    }
    uploadFiles(event.dataTransfer.files);
  }

  function onItemDragStart(index) {
    if (!canReorder || disabled) {
      return;
    }
    dragIndexRef.current = index;
  }

  function onItemDragOver(event, index) {
    if (!canReorder || dragIndexRef.current === null) {
      return;
    }
    event.preventDefault();
    setDragOverIndex(index);
  }

  function onItemDrop(index) {
    if (!canReorder || dragIndexRef.current === null) {
      return;
    }

    const from = dragIndexRef.current;
    dragIndexRef.current = null;
    setDragOverIndex(null);

    if (from === index) {
      return;
    }

    const next = [...urls];
    const [item] = next.splice(from, 1);
    next.splice(index, 0, item);
    emit(next);
  }

  return (
    <div className={`image-uploader ${disabled ? "image-uploader--disabled" : ""}`}>
      {label ? <span className="image-uploader__label">{label}</span> : null}

      {urls.length > 0 ? (
        <ul className="image-uploader__preview-list">
          {urls.map((url, index) => (
            <li
              key={`${url}-${index}`}
              className={`image-uploader__preview-item ${
                dragOverIndex === index ? "image-uploader__preview-item--over" : ""
              }`}
              draggable={canReorder && !disabled && !uploading}
              onDragStart={() => onItemDragStart(index)}
              onDragOver={(event) => onItemDragOver(event, index)}
              onDrop={() => onItemDrop(index)}
              onDragEnd={() => {
                dragIndexRef.current = null;
                setDragOverIndex(null);
              }}
            >
              {multiple && index === 0 ? (
                <span className="image-uploader__principal">Principal</span>
              ) : null}
              <img
                src={resolveMediaUrl(toThumbPath(url) || url)}
                alt={`Vista previa ${index + 1}`}
                onError={(event) => {
                  event.currentTarget.src = resolveMediaUrl(url);
                }}
              />
              <div className="image-uploader__item-actions">
                {canReorder ? (
                  <div className="image-uploader__reorder">
                    <button
                      type="button"
                      aria-label="Subir imagen"
                      disabled={disabled || uploading || index === 0}
                      onClick={() => moveImage(index, "up")}
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      aria-label="Bajar imagen"
                      disabled={disabled || uploading || index === urls.length - 1}
                      onClick={() => moveImage(index, "down")}
                    >
                      ▼
                    </button>
                  </div>
                ) : null}
                <button
                  type="button"
                  className="image-uploader__remove"
                  onClick={() => handleRemove(index)}
                  disabled={disabled || uploading}
                >
                  Quitar
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {canAdd ? (
        <div
          className={`image-uploader__dropzone ${
            dragging ? "image-uploader__dropzone--active" : ""
          } ${uploading ? "image-uploader__dropzone--busy" : ""}`}
          onDragEnter={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={() => setDragging(false)}
          onDrop={onDropzoneDrop}
          onClick={() => {
            if (!disabled && !uploading) {
              inputRef.current?.click();
            }
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              inputRef.current?.click();
            }
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            multiple={multiple}
            hidden
            disabled={disabled || uploading}
            onChange={(event) => uploadFiles(event.target.files)}
          />
          <strong>{uploading ? "Subiendo imagen..." : "Arrastra o haz clic"}</strong>
          <span>JPG, PNG o WEBP · máx. {maxMb} MB</span>
        </div>
      ) : null}

      {fileIssues.length > 0 ? (
        <ul className="image-uploader__issues" role="alert">
          {fileIssues.map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export default ImageUploader;
