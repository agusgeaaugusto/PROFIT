# Harbiz Lite — Supabase (Static Web App)

Una mini-app tipo *Harbiz* (gestión para profesionales de fitness/servicios) construida con **HTML/CSS/JS** + **Supabase**.
Es 100% estática, ideal para **GitHub Pages** (sin build). Incluye:
- Autenticación (email/contraseña)
- CRUD básico de **Clientes** y **Servicios**
- Esqueleto de **Turnos/Citas**
- SQL de esquema + RLS Policies
- Diseñada mobile-first con un layout sencillo

---

## 1) Requisitos
- Cuenta en [Supabase](https://supabase.com/).
- Proyecto creado, con URL del proyecto y **anon key**.
- Email/Password auth activado (Authentication → Providers → Email).

## 2) Configurar Supabase (tablas + RLS)
1. En tu proyecto Supabase, abre **SQL Editor**.
2. Copia y ejecuta **`supabase/schema.sql`**.
3. Luego copia y ejecuta **`supabase/policies.sql`**.
4. (Opcional) Crea el bucket de Storage llamado `documents` (ver `supabase/storage-buckets.md`).

## 3) Configurar la app (frontend)
1. Duplica `src/config.example.js` como `src/config.js`.
2. Reemplaza los valores por tu **SUPABASE_URL** y **SUPABASE_ANON_KEY**.

```js
// src/config.js
export const SUPABASE_URL = "https://TU-PROYECTO.supabase.co";
export const SUPABASE_ANON_KEY = "eyJ...";
```

## 4) Probar localmente
Simple: abre `public/index.html` con un servidor estático (o doble clic y acepta popups del navegador si se bloquean).
- O usa VS Code `Live Server` o `python -m http.server` desde la carpeta `public`.

## 5) Deploy en GitHub Pages
1. Crea un repo y sube toda esta carpeta.
2. En **Settings → Pages**, selecciona la rama `main` y carpeta `/public` como fuente.
3. Espera a que se publique y abre la URL.
4. Verifica: el login debería cargar, iniciar sesión y redirigir al panel.

## 6) Estructura
```
harbiz-lite-supabase/
├─ public/
│  ├─ index.html
│  ├─ styles.css
│  └─ logo.svg
├─ src/
│  ├─ config.example.js
│  ├─ config.js           (tú lo creas)
│  ├─ supabase.js
│  ├─ auth.js
│  ├─ ui.js
│  ├─ main.js
│  └─ modules/
│     ├─ dashboard.js
│     ├─ clients.js
│     ├─ services.js
│     ├─ appointments.js
│     └─ files.js
└─ supabase/
   ├─ schema.sql
   ├─ policies.sql
   └─ storage-buckets.md
```

## 7) Notas
- **RLS**: todas las tablas están protegidas. Cada fila tiene `owner` = `auth.uid()`.
- Si ves errores 401/403: revisa que tu sesión esté activa y que creaste `config.js` con la key anónima correcta.
- Este proyecto es “base”: puedes extender módulos (planes, suscripciones, pagos, etc.).

---

**Licencia:** MIT
