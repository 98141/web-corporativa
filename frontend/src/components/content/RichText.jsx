import DOMPurify from "dompurify";
import "./RichText.css";

const NBSP = String.fromCharCode(160);

function RichText({ html, className = "" }) {
  if (!html) {
    return null;
  }

  const normalized = html.split(NBSP).join(" ");

  return (
    <div
      className={`rich-text ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(normalized) }}
    />
  );
}

export default RichText;
