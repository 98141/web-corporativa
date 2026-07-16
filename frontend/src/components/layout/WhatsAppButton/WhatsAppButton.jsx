import { WHATSAPP_MESSAGE, WHATSAPP_NUMBER } from "../../../constants/contact";
import "./WhatsAppButton.css";

function WhatsAppButton() {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

  return (
    <a
      className="whatsapp-button"
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Escribir por WhatsApp a Industrias Naisad"
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path
          fill="currentColor"
          d="M16.1 3C9.3 3 3.7 8.5 3.7 15.3c0 2.2.6 4.3 1.7 6.1L3 29l7.8-2.3c1.7.9 3.6 1.4 5.3 1.4 6.8 0 12.4-5.5 12.4-12.3S22.9 3 16.1 3zm0 22.2c-1.7 0-3.4-.5-4.9-1.3l-.4-.2-4.6 1.4 1.4-4.5-.2-.4c-1-1.6-1.5-3.4-1.5-5.3 0-5.5 4.5-10 10.1-10s10.1 4.5 10.1 10-4.5 10.3-10 10.3zm5.6-7.5c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.1-.8 1-1 1.2-.4.2-.7 0c-.3-.2-1.2-.4-2.3-1.4-1-.9-1.5-2-1.8-2.5s0-.5.1-.7.3-.4.4-.6.2-.4.3-.6 0-.5-.1-.6c-.1-.2-.7-1.7-1-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.8 1.2 3.2 1.4 3.4c.2.3 2.4 3.7 5.8 5.1 2.1.9 2.9.9 4 .8.6-.1 1.8-.8 2.1-1.5.3-.7.3-1.3.2-1.5-.1-.1-.3-.2-.6-.3z"
        />
      </svg>
    </a>
  );
}

export default WhatsAppButton;
