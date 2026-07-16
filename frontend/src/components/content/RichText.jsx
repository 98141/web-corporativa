import DOMPurify from "dompurify";
import "./RichText.css";

function RichText({ html, className = "" }) {
  if (!html) {
    return null;
  }

  return (
    <div
      className={`rich-text ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }}
    />
  );
}

export default RichText;
