# Escritor de novelas · Narratólogo + Manual de estilo v1.8

Aplicación web *full-stack* (Next.js 14 App Router + Neon PostgreSQL + Vercel) diseñada para **escribir y estructurar novelas** combinando el perfil analítico del **Narratólogo** (McKee, Egri, Todorov, Genette, Propp, Vogler/Campbell, Barthes, Truby y *kishōtenketsu*) con el cumplimiento obligatorio del ***Manual de estilo de Moris Polanco · Versión 1.8 · La escritura que conmueve***.

## Qué incluye

- **Escritura narratológica guiada**: redacta capítulos completos, escenas nuevas, continuaciones o reescrituras de *sjuzhet* fundamentadas en marcos teóricos nombrados y en las 30 reglas de emoción (`E-1`–`E-30`), las 10 reglas del español de Guatemala (`G-1`–`G-10`) y el inventario personal de vicios (Cap. 18).
- **Biblia de historia viva**: gestiona el análisis estructural (idea controladora, actos, curva de tensión, asimetría de información, problemas estructurales), arcos de personaje (deseo vs. necesidad, fantasma/herida, mentira, 5 hitos), mapa de la pérdida, objetos testigo y deudas narrativas (*Chekhov's gun*).
- **Auditoría en vivo del Manual v1.8**: detecta sobre la marcha muletillas prohibidas, gerundios adjetivos, «con esa…», verbo «sentir» como atajo emocional, avisos retrospectivos y nombres de emociones sin escena.
- **Historial de 50 pasos (Deshacer / Rehacer)**: atajos `Ctrl+Z` / `Ctrl+Y` y botón rápido en notificaciones.
- **Persistencia en Neon PostgreSQL**: cuentas con contraseñas cifradas (`crypto.scrypt`), sesiones `httpOnly`, autoguardado de novelas, historial de versiones y exportación en `.txt`, `.md`, `.json` y `.pdf` vectorial (Carta, Times, márgenes de 72 pt).

## Variables de entorno en Vercel

Configura estas variables en tu proyecto de Vercel (y en `.env.local` para desarrollo local):

| Variable | Requerida | Descripción |
| :--- | :--- | :--- |
| `DATABASE_URL` | Sí | Cadena de conexión de Neon PostgreSQL (`postgresql://...?sslmode=require`). |
| `AUTH_SECRET` | Sí | Secreto aleatorio de al menos 32 caracteres para firmar las sesiones. |
| `OPENROUTER_API_KEY` | Opcional | Clave de OpenRouter en el servidor. Si no se define o falla, la aplicación usa automáticamente el motor narratológico local. |

## Despliegue rápido en Vercel

1. Crea una base de datos en **Neon** y copia su `DATABASE_URL`.
2. Sube este proyecto a un repositorio o impórtalo directamente en **Vercel** (`framework: nextjs`, Node `22.x`).
3. Añade `DATABASE_URL`, `AUTH_SECRET` y (opcionalmente) `OPENROUTER_API_KEY`.
4. Despliega: las tablas (`users`, `novels`, `novel_versions`) se inicializan automáticamente en la primera petición.

## Desarrollo local

```bash
npm install
npm run dev
```
