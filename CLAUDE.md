# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm install`: install dependencies
- `npm run dev`: start the server (`node server.js`) on `PORT`, default 8080. It does not auto-reload, so restart after changes.

There is no build step, linter or test suite (`npm test` is a placeholder that exits 1).

## Environment

`.env` is loaded through `dotenv` and is required for the app to work:

- `MONGO_URI`: MongoDB
- `SUPABASE_URL`, `SUPABASE_KEY`: Supabase (fixture PDF storage; the startup check queries table `emechanicz`)
- `CLOUD_NAME`, `CLOUD_KEY`, `CLOUD_SECRET`: Cloudinary (gallery and product images)
- `RESEND_API_KEY`: contact form email through Resend
- `UID`, `PASSWORD` (a **bcrypt hash**, not plaintext), `JWT_SECRET`: the single admin account
- `NODE_ENV=production`: makes the auth cookie `secure`

On startup the server logs 🟢/🔴 connection status for MongoDB and Supabase. A failed connection does not stop the server.

## Architecture

This is a server-rendered Express 5 + EJS marketing site for eMechanicz, with a small admin CMS. It is plain CommonJS with no frontend framework or bundler.

- **`server.js`** mounts four groups of routes:
  - `/`: public pages (`routes/webSiteRoute.js`)
  - `/admin`: admin login and dashboards (`routes/adminRoute.js`)
  - `/api`: JSON endpoints, shared by `imageRoute`, `productRoute`, `fixtureRoute` and `emailRoute`
- **Views**: `views/*.ejs` are public pages and include `views/partials/*` (navbar, footer and others). Admin pages are in `views/adminPages/`, with partials in `views/partials/admin/`.
- **Client JS** (`public/scripts/*.js`): vanilla JS that calls the `/api/*` endpoints with `fetch`. The admin dashboards upload and delete content this way. `main.js` posts the contact form to `/api/send-email`.
- **Static data**: the services catalog is `public/services.json`. `webSiteRoute` reads it from disk on each request and filters it by `category` for `/services/:id`.
- **Product catalog and showcase**: `data/productCatalog.json` holds detailed catalog products: headline, features and per-industry use cases. They are kept in code, not in MongoDB, so they can't be edited from the admin dashboard. For categories in `SHOWCASE_CATEGORIES` (in `webSiteRoute.js`, currently `automatic-test-fixtures`), `/products/:id` merges catalog items and admin-added database products into Apple-style swipeable cards. Each card opens a `<dialog>` detail sheet. The cards are driven by `public/scripts/productShowcase.js` and styled under `.ats-*` in `main.css`. Other categories keep the original fixed-height grid.

### Data storage

MongoDB is reached mostly through **raw collections** (`mongoose.connection.collection('...')`), not schemas. The only model is a schemaless (`strict: false`) `Product` model in `webSiteRoute.js`. The collections are:

| Collection | Written by | File storage |
|---|---|---|
| `GalleryImages` (`imageUrl`, `imageTitle`, `imageDescription`) | `POST /api/upload-images` | Cloudinary, folder `EmechaniczImages` |
| `Products` (`category`, `productName`, `productDescription`, `productImagesUrl[]`) | `POST /api/upload-product` | Cloudinary |
| `Fixtures` (`fixtureURL`, `industryType`, `fixtureTitle`, `fixtureDescription`) | `POST /api/fixtures/upload-fixture` | Supabase bucket `emechanicz_fixtures` (PDF only) |

The two storage services handle uploads differently:

- **Images**: multer `diskStorage` writes files to the OS temp dir. `controller/imageUpload.Controller.js` sends them to Cloudinary, and the route then unlinks the temp files.
- **Fixture PDFs**: multer `memoryStorage` keeps the file in memory, and the route uploads the buffer to Supabase.
- **Deletes** take `{ id, url(s) }` in the JSON body. The handler works out the storage key from the public URL (the Cloudinary `public_id`, or the Supabase bucket and path), deletes the file from storage, then deletes the Mongo document.

### Auth

There is one admin. The rate-limited `POST /admin/validate-credentials` endpoint compares the submitted credentials against `UID` and `PASSWORD` (bcrypt) in the environment, then sets an httpOnly `token` JWT cookie that lasts 2 hours. `middleware/verifyToken.middleware.js` protects the admin dashboards and every mutating `/api` route. When the token is missing or invalid, it **redirects to `/`** and does not return a 401.

The contact email is sent from `website@emechanicz.com` to `sales@` with `service@` in CC. These addresses are hardcoded in `services/email.js`.
