import { useEffect, useId, useRef } from "react";
import Quill from "quill";
import "quill/dist/quill.snow.css";
import "./RichTextEditor.css";

const TOOLBAR = [
  ["bold", "italic"],
  [{ list: "bullet" }, { list: "ordered" }],
  ["clean"],
];

const BUTTON_LABELS = {
  ".ql-bold": "Negrita",
  ".ql-italic": "Cursiva",
  ".ql-list[value='bullet']": "Lista con viñetas",
  ".ql-list[value='ordered']": "Lista numerada",
  ".ql-clean": "Limpiar formato",
};

function RichTextEditor({
  label,
  value = "",
  onChange,
  error = "",
  hint = "",
  required = false,
  className = "",
}) {
  const generatedId = useId();
  const editorRef = useRef(null);
  const quillRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const lastEmittedRef = useRef(value);
  const initialValueRef = useRef(value);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!editorRef.current || quillRef.current) return undefined;

    const quill = new Quill(editorRef.current, {
      theme: "snow",
      modules: { toolbar: TOOLBAR },
      formats: ["bold", "italic", "list"],
      placeholder: "Escribe el contenido…",
    });
    quillRef.current = quill;

    if (initialValueRef.current) {
      quill.clipboard.dangerouslyPasteHTML(initialValueRef.current, "silent");
    }

    const toolbar = quill.getModule("toolbar")?.container;
    Object.entries(BUTTON_LABELS).forEach(([selector, text]) => {
      toolbar?.querySelector(selector)?.setAttribute("aria-label", text);
      toolbar?.querySelector(selector)?.setAttribute("title", text);
    });

    const handleChange = (_delta, _oldDelta, source) => {
      if (source !== "user") return;
      const html = quill.getText().trim()
        ? quill.getSemanticHTML().trim().replace(/ /g, " ")
        : "";
      lastEmittedRef.current = html;
      onChangeRef.current?.(html);
    };

    quill.on("text-change", handleChange);
    return () => {
      quill.off("text-change", handleChange);
      quillRef.current = null;
    };
  }, []);

  useEffect(() => {
    const quill = quillRef.current;
    if (!quill || value === lastEmittedRef.current) return;

    const current = quill.getText().trim()
      ? quill.getSemanticHTML().trim()
      : "";
    if (current !== value) {
      quill.setText("", "silent");
      if (value) quill.clipboard.dangerouslyPasteHTML(value, "silent");
    }
    lastEmittedRef.current = value;
  }, [value]);

  const errorId = `${generatedId}-error`;
  const hintId = `${generatedId}-hint`;

  return (
    <div
      className={`rich-text-editor ${error ? "has-error" : ""} ${className}`.trim()}
    >
      {label ? (
        <label className="ui-field__label" htmlFor={generatedId}>
          {label}
          {required ? " *" : ""}
        </label>
      ) : null}
      <div
        id={generatedId}
        ref={editorRef}
        aria-describedby={error ? errorId : hint ? hintId : undefined}
      />
      {hint ? (
        <p id={hintId} className="rich-text-editor__hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <span id={errorId} className="ui-field__error">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export default RichTextEditor;
