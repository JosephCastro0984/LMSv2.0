# LibTrack (React + Vite + Tailwind + Supabase)

React version of the LibTrack library portal. Same Supabase project, same database
functions (`borrow_book`, `return_book`, `reserve_book`, `confirm_pickup`) and the
`create-member` edge function as the plain-HTML version.

## Run it

```powershell
npm install
npm run dev          # opens http://localhost:5173
```

If PowerShell blocks npm, use `npm.cmd install` and `npm.cmd run dev`
(or run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` once).

## Settings

`.env` holds the Supabase URL and the publishable key (safe to expose in a browser app):

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

Never put the `service_role` key in this project.

## Deploy

```powershell
npm run build        # creates the dist/ folder
```

Upload `dist/` to Netlify / Cloudflare Pages / Vercel (or connect the repo with
build command `npm run build`, output folder `dist`). Add the two `VITE_` variables in the
host's environment settings, then put the live address in
Supabase > Authentication > URL Configuration > Site URL.

The admin member-registration endpoint must also be deployed to the same Supabase project:

```powershell
npx supabase login
npx supabase functions deploy create-member --project-ref <project-ref>
```

The project ref is the subdomain in `VITE_SUPABASE_URL`. The function uses Supabase's
`SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` function secrets.

## Where the old code went

| Old (index.html / app.js)                         | New                                          |
| ------------------------------------------------- | -------------------------------------------- |
| `supabaseClient`                                  | `src/lib/supabase.js`                        |
| `db` arrays + `loadLibraryData` + CRUD functions  | `src/context/LibraryContext.jsx`             |
| login / register / logout / change password       | `src/context/AuthContext.jsx`                |
| `showToast`                                       | `src/context/ToastContext.jsx`               |
| `toggleTheme`                                     | `src/hooks/useTheme.js`                      |
| login + register screen                           | `src/components/AuthScreen.jsx`              |
| sidebar, header, view switching                   | `Sidebar.jsx`, `Header.jsx`, `AppShell.jsx`  |
| dashboard, books, members, circulation, issue     | `src/features/admin/`                        |
| browse, my loans, library card                    | `src/features/user/`                         |
| `styles.css` / `tailwind-config.js`               | `src/index.css` / `tailwind.config.js`       |
