#!/usr/bin/env bash
# Respaldo de MongoDB (mongodump) → ./backups con timestamp.
# Automatización de cron/despliegue: Sprint 6.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
BACKUP_ROOT="${BACKEND_ROOT}/backups"
STAMP="$(date +%Y%m%d_%H%M%S)"
OUT_DIR="${BACKUP_ROOT}/naisad_${STAMP}"

# Cargar MONGODB_URI desde .env si existe y no está en el entorno
if [[ -z "${MONGODB_URI:-}" && -f "${BACKEND_ROOT}/.env" ]]; then
  # shellcheck disable=SC1091
  set -a
  # Extraer solo MONGODB_URI sin ejecutar el resto del .env
  MONGODB_URI="$(grep -E '^MONGODB_URI=' "${BACKEND_ROOT}/.env" | head -n1 | cut -d= -f2- | tr -d '\r' | sed 's/^["'\'']//;s/["'\'']$//')"
  set +a
fi

MONGODB_URI="${MONGODB_URI:-mongodb://127.0.0.1:27017/naisad}"

mkdir -p "${BACKUP_ROOT}"

echo "Respaldo MongoDB → ${OUT_DIR}"
echo "URI: ${MONGODB_URI%%@*}@***" # ocultar credenciales si las hubiera

mongodump --uri="${MONGODB_URI}" --out="${OUT_DIR}"

echo "OK: ${OUT_DIR}"
