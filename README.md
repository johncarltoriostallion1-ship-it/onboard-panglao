# Onboard Panglao Beach Resort — redesigned site

Clean, multi-page booking layout (Home, Rooms, Packages, Tours, Gallery, About, Reviews, Contact).
Built with Vite + React + React Router.

Run locally:  npm install  then  npm run dev
Deploy on Vercel: import the folder/repo, framework "Vite". vercel.json already handles page links.

All content (rooms, prices, packages, reviews, photos, contact) is in src/data.ts.

## Admin panel
Open /admin (e.g. http://localhost:5173/admin) and sign in with the Supabase login.
Everything editable: videos, all site photos, homepage headline, rooms, packages, gallery, reviews
(+ approving new guest reviews), extra person rates, contact details.

One-time database setup: run supabase/setup.sql in Supabase > SQL Editor.
Supabase project: azrmegimaqjzyoraotpg (URL + publishable key in src/lib/supabase.ts).
