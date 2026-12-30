# Gen-i Frontend

React + Vite + Tailwind + Framer Motion + Axios.

## Run
```bash
npm install
npm run dev      # http://localhost:5173
```
Set `VITE_API_URL` in `.env` (default `http://localhost:5000/api`). Backend `CLIENT_URL` must be `http://localhost:5173`.

## Structure
- `src/pages` landing, auth, dashboard, create, explore, gallery, detail, profile, admin
- `src/components` common, landing, layout
- `src/services` one file per backend module
- `src/context/AuthContext.jsx` token + user + role

## Verify against your backend
Response shapes were written defensively. If something does not show up, check these spots:
- `services/authService.js`: verify-email body is `{ email, code }`, reset-password body is `{ email, code, newPassword }`.
- `services/imageService.js`: `regenerate` route path (`POST /images/:id/regenerate`) is a guess.
- `context/AuthContext.jsx`: login reads `data.token` and `data.user`.
- Gallery pagination reads `pagination.totalPages`.
