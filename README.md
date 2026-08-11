# Planificador de Contenido

Calendario editorial para planificar historias y publicaciones de Instagram:
subir fotos por día, escribir el caption, previsualizar cómo se ve en Instagram
y exportar a PDF. Guarda todo en Supabase, con edición del equipo en tiempo real.

## Stack

- **Frontend:** Vite + React
- **Backend / base de datos:** Supabase (Postgres + Storage + Realtime)
- **Hosting:** Vercel

## Correr en local

```bash
npm install
npm run dev
```

Necesitás un archivo `.env` (mirá `.env.example`) con:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

## Base de datos

El esquema está en [`supabase/schema.sql`](supabase/schema.sql).
Se corre una sola vez en el **SQL Editor** de Supabase.

## Deploy en Vercel

1. Importar este repo en [vercel.com](https://vercel.com) (detecta Vite solo).
2. En **Settings → Environment Variables** agregar `VITE_SUPABASE_URL` y
   `VITE_SUPABASE_ANON_KEY` (los mismos del `.env`).
3. Deploy. Cada `git push` vuelve a deployar automáticamente.

> El `.env` NO se sube al repo (está en `.gitignore`). Las claves van en las
> variables de entorno de Vercel.
