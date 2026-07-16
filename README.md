# Web corporativa — Industrias Naisad

Sitio corporativo y panel administrativo (MERN).

## Estructura

- `frontend/` — React + Vite
- `backend/` — Express + MongoDB
- `docs/` — especificación, sprints, modelo de datos y API

## Requisitos

- Node.js 20+
- MongoDB en ejecución local

## Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

API en `http://localhost:5000/api`.

### Seed del superadministrador

El comando `npm run seed` crea el superadmin **solo si la base no tiene usuarios**.

Variables en `.env`:

```env
SEED_ADMIN_EMAIL=admin@naisad.com
SEED_ADMIN_PASSWORD=AdminNaisad123!
JWT_SECRET=naisad_dev_jwt_secret_change_me_2026
JWT_EXPIRES_IN=8h
MONGODB_URI=mongodb://127.0.0.1:27017/naisad
```

### Credenciales de desarrollo

| Campo | Valor |
| --- | --- |
| Correo | `admin@naisad.com` |
| Contraseña | `AdminNaisad123!` |
| Rol | superadmin |

> Cambiar estas credenciales fuera del entorno local.

## Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App en `http://localhost:5173`.

Panel: `http://localhost:5173/admin/login`

## Respaldo de base de datos

Script: `backend/scripts/backup.sh` (requiere `mongodump` en el PATH).

```bash
cd backend
bash scripts/backup.sh
# → backups/naisad_YYYYMMDD_HHMMSS/
```

Usa `MONGODB_URI` del entorno o de `backend/.env`. La carpeta `backups/` no se versiona. La automatización en cron/despliegue queda para el Sprint 6.

## Notas del Sprint 1

- Autenticación JWT + gestión de usuarios (solo superadmin)
- LoadingOverlay y toasts en operaciones del panel
- `/admin/design-system` existe solo para superadmin (decisión D-015)
