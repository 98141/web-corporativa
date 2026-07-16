import { resolveMediaUrl } from "../../../utils/mediaUrl";
import "./UserAvatar.css";

function getUserInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) {
    return "U";
  }
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function UserAvatar({ user, name, avatar, size = "md", className = "" }) {
  const displayName = user?.name || name || "Usuario";
  const image = user?.avatar || avatar || "";

  return (
    <span
      className={`user-avatar user-avatar--${size} ${className}`.trim()}
      aria-label={displayName}
      title={displayName}
    >
      {image ? (
        <img src={resolveMediaUrl(image)} alt="" />
      ) : (
        <span aria-hidden="true">{getUserInitials(displayName)}</span>
      )}
    </span>
  );
}

export default UserAvatar;
