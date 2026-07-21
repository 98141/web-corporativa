import { useRef, useState } from "react";
import Button from "../common/Button/Button";

function FileDropzone({ files, error, fieldRef, onAddFiles, onRemoveFile }) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  return (
    <div className="quote-form__files">
      <span className="ui-field__label">Adjuntos (opcional)</span>
      <div
        className={`quote-form__dropzone ${dragActive ? "is-active" : ""}`}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragActive(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragActive(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragActive(false);
          onAddFiles(event.dataTransfer.files);
        }}
      >
        <span className="quote-form__dropzone-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="28" height="28">
            <path
              fill="currentColor"
              d="M12 3a1 1 0 011 1v9.59l2.3-2.3a1 1 0 111.4 1.42l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 111.4-1.42l2.3 2.3V4a1 1 0 011-1zm-7 14a1 1 0 011 1v1h12v-1a1 1 0 112 0v1a2 2 0 01-2 2H6a2 2 0 01-2-2v-1a1 1 0 011-1z"
            />
          </svg>
        </span>
        <p>Arrastra archivos aquí o selecciónalos</p>
        <p className="quote-form__dropzone-hint">
          Máximo 3 archivos · 5 MB · PDF, JPG, PNG o WEBP
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => inputRef.current?.click()}
        >
          Seleccionar archivos
        </Button>
        <input
          ref={(node) => {
            inputRef.current = node;
            if (typeof fieldRef === "function") fieldRef(node);
          }}
          type="file"
          multiple
          className="quote-form__dropzone-input"
          accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
          onChange={(event) => {
            onAddFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>
      {error ? <span className="ui-field__error">{error}</span> : null}
      {files.length > 0 ? (
        <ul className="quote-form__file-list">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`}>
              <span>
                {file.name} ({Math.ceil(file.size / 1024)} KB)
              </span>
              <button type="button" onClick={() => onRemoveFile(index)}>
                Quitar
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export default FileDropzone;
