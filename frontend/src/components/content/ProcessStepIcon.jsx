import { getProcessIconLabel } from "../../constants/processIcons";
import "./ProcessStepIcon.css";

function ProcessStepIcon({ iconId, className = "" }) {
  const label = getProcessIconLabel(iconId);

  return (
    <span
      className={`process-step-icon ${className}`.trim()}
      aria-hidden="true"
      title={label}
    >
      <ProcessGlyph id={iconId} />
    </span>
  );
}

function ProcessGlyph({ id }) {
  switch (id) {
    case "search":
      return (
        <svg viewBox="0 0 24 24">
          <path fill="currentColor" d="M10 4a6 6 0 104.47 10.03l4.25 4.25 1.41-1.41-4.25-4.25A6 6 0 0010 4zm0 2a4 4 0 110 8 4 4 0 010-8z" />
        </svg>
      );
    case "flask":
      return (
        <svg viewBox="0 0 24 24">
          <path fill="currentColor" d="M9 3h6v2h-1v5.59l4.7 7.83A2 2 0 0116.94 21H7.06a2 2 0 01-1.76-2.58L10 10.59V5H9V3zm2 2v5.17L7.62 19h8.76L13 10.17V5h-2z" />
        </svg>
      );
    case "package":
      return (
        <svg viewBox="0 0 24 24">
          <path fill="currentColor" d="M12 3l8 4v10l-8 4-8-4V7l8-4zm0 2.2L7 7.5v8.3l5 2.5 5-2.5V7.5l-5-2.3z" />
        </svg>
      );
    case "document":
      return (
        <svg viewBox="0 0 24 24">
          <path fill="currentColor" d="M8 3h7l3 3v15H8V3zm7 1.5V7h2.5L15 4.5zM10 11h8v2h-8v-2zm0 4h8v2h-8v-2z" />
        </svg>
      );
    case "check":
      return (
        <svg viewBox="0 0 24 24">
          <path fill="currentColor" d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" />
        </svg>
      );
    case "factory":
      return (
        <svg viewBox="0 0 24 24">
          <path fill="currentColor" d="M3 20V9l4 2V9l4 2V7l4 2v11H3zm2-2h14v-7.3l-2-1V15h-2v-3.3l-2-1V15H9v-3.3l-2-1V18z" />
        </svg>
      );
    case "truck":
      return (
        <svg viewBox="0 0 24 24">
          <path fill="currentColor" d="M3 6h11v9H3V6zm13 0h3.5L21 11v4h-2a3 3 0 11-6 0H9a3 3 0 11-6 0H3v-2h1V6zm2 2.5V11H17V8.5zM6 18a1.5 1.5 0 103 0 1.5 1.5 0 00-3 0zm11 0a1.5 1.5 0 103 0 1.5 1.5 0 00-3 0z" />
        </svg>
      );
    case "shield":
      return (
        <svg viewBox="0 0 24 24">
          <path fill="currentColor" d="M12 2l8 3v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10V5l8-3zm0 2.2L6 6.2v4.8c0 3.8 2.5 6.8 6 8 3.5-1.2 6-4.2 6-8V6.2l-6-2z" />
        </svg>
      );
    case "users":
      return (
        <svg viewBox="0 0 24 24">
          <path fill="currentColor" d="M12 12a4 4 0 100-8 4 4 0 000 8zm-7 9a7 7 0 0114 0v1H5v-1zm2-1h10a5 5 0 00-10 0z" />
        </svg>
      );
    case "leaf":
      return (
        <svg viewBox="0 0 24 24">
          <path fill="currentColor" d="M17 3C10 3 5 8 5 15c0 2.2 1.8 4 4 4h8c3.3 0 6-2.7 6-6 0-5.5-3.5-10-6-10zm-1 2c2.1 1.6 3.5 4 3.8 7H9c.3-4.2 3.2-7.5 7-7z" />
        </svg>
      );
    case "star":
      return (
        <svg viewBox="0 0 24 24">
          <path fill="currentColor" d="M12 2l2.4 4.9L20 8l-4 3.9.9 5.6L12 15.4 7.1 17.5 8 11.9 4 8l5.6-1.1L12 2z" />
        </svg>
      );
    case "idea":
    default:
      return (
        <svg viewBox="0 0 24 24">
          <path fill="currentColor" d="M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2zm-1 18h2v2h-2v-2z" />
        </svg>
      );
  }
}

export default ProcessStepIcon;
