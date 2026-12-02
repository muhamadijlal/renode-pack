# renode-pack

**Re**act + **Node** starter **pack**.

Starter template **React + Node.js**. Pilih mau buat backend saja, frontend saja, atau keduanya.

| Bagian | Isi |
|---|---|
| **Backend** | Express 5, Knex (PostgreSQL), JWT + refresh token, RBAC, zod validation, error handler terpusat, log harian (winston), rate limiter, CORS, helmet, migration & seed, unit test (Vitest) |
| **Frontend** | React 19, Vite, React Router, Redux Toolkit (state management), axios (interceptor + refresh otomatis), Tailwind CSS, halaman login/register/dashboard/admin |

## Cara pakai

```bash
# Interaktif: nanti ditanya nama project & mau pilih apa
npx renode-pack my-app

# Langsung pilih
npx renode-pack my-app --both       # backend + frontend
npx renode-pack my-app --backend    # backend saja
npx renode-pack my-app --frontend   # frontend saja

# Tambahkan --install untuk langsung npm install
npx renode-pack my-app --both --install
```

Hasilnya:

```
--both                    --backend / --frontend
my-app/                   my-app/
├── backend/              ├── src/
└── frontend/             └── ...  (isi langsung di folder project)
```

CLI otomatis membuat `.env` dari `.env.example` dan mengisi `JWT_ACCESS_SECRET` dengan string acak.

## Kalau belum di-publish ke npm

Upload folder ini ke GitHub, lalu jalankan langsung dari repo:

```bash
npx github:muhamadijlal/renode-pack my-app --both
```

Atau dari folder lokal:

```bash
node path/ke/renode-pack/bin/index.js my-app --both
```

## Publish ke npm (opsional)

```bash
npm login
npm publish
```

Nama `renode-pack` masih tersedia di npm (dicek Desember 2026). Kalau nanti sudah dipakai orang lain, ganti `name` di `package.json` (misal `@muhamadijlal/renode-pack`, publish dengan `npm publish --access public`).

## Struktur repo ini

```
renode-pack/
├── bin/index.js          # kode CLI (tanpa dependency)
└── templates/
    ├── backend/          # template backend
    └── frontend/         # template frontend
```

Mau ubah template? Edit file di `templates/`. Di dalam template, `.gitignore` sengaja dinamai `_gitignore` karena npm membuang file `.gitignore` saat publish; CLI mengembalikan namanya.

Penjelasan detail tiap bagian ada di `templates/backend/README.md` dan `templates/frontend/README.md`.
