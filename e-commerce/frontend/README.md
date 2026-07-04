# Frontend

This is a small Vite + React app for the Rust backend in `../`.

## Run

1. Start the backend:

```bash
cd e-commerce
cargo run
```

2. Install frontend dependencies:

```bash
cd frontend
npm install
```

3. Start the React app:

```bash
npm run dev
```

4. Open:

```text
http://localhost:5173
```

## API connection

The Vite dev server proxies these paths to `http://127.0.0.1:3000`:

- `/auth`
- `/products`
- `/users`
- `/health`

If your backend runs on a different host or port, set:

```bash
VITE_BACKEND_URL=http://127.0.0.1:3000
```

## Product images and admin access

- Product create, update, and delete are admin-only.
- Product records include `image_url`, so the form accepts an image URL rather than a file upload.
- If you log in as the bootstrap admin account, you can add, edit, and delete products from the UI.
