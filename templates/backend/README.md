# Backend: Express + Knex + JWT

REST API dengan auth (register, login, refresh token, RBAC), error handling terpusat, log harian, migration, rate limiter, dan unit test (Vitest).

## Cara menjalankan

```bash
npm install
# 1. Buat database kosong di PostgreSQL, misal: starter_db
# 2. Sesuaikan DB_* di file .env
npm run migrate      # buat tabel
npm run seed         # buat akun admin: admin@example.com / admin12345
npm run dev          # jalan di http://localhost:3000
```

Butuh **Node.js 22.12 ke atas**. `.env` dibaca pakai `process.loadEnvFile` bawaan Node (tanpa dotenv), dan Vitest juga butuh Node 22.12+.

## Daftar perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan server, otomatis restart saat file berubah |
| `npm start` | Jalankan server (untuk production) |
| `npm test` | Jalankan semua unit test |
| `npm run test:watch` | Unit test jalan ulang otomatis tiap file berubah |
| `npm run migrate` | Jalankan semua migration yang belum jalan |
| `npm run migrate:rollback` | Batalkan migration batch terakhir |
| `npm run migrate:rollback:all` | Batalkan semua migration |
| `npm run migrate:status` | Lihat migration mana yang sudah/belum jalan |
| `npm run migrate:make nama_migration` | Buat file migration baru |
| `npm run seed` | Isi data awal |
| `npm run seed:make nama_seed` | Buat file seed baru |

## Struktur folder

```
backend/
├── .env                  # konfigurasi (JANGAN di-commit)
├── knexfile.js           # konfigurasi database untuk app & CLI migration
├── database/
│   ├── migrations/       # perubahan struktur tabel (up & down)
│   └── seeds/            # data awal
├── storage/logs/         # file log harian (app-YYYY-MM-DD.log, error-YYYY-MM-DD.log)
├── tests/unit/           # unit test, struktur folder sama dengan src/
├── vitest.config.js      # konfigurasi unit test
├── CLAUDE.md             # aturan project untuk Claude Code
└── src/
    ├── server.js         # titik masuk: cek DB lalu jalankan server
    ├── app.js            # rakit middleware & routes (urutan penting)
    ├── config/           # semua konfigurasi (env, database, logger, cors, rate-limit)
    ├── constants/        # nilai tetap (roles)
    ├── errors/           # class error (NotFoundError, ForbiddenError, ...)
    ├── middlewares/      # authenticate, authorize, validate, error-handler, ...
    ├── routes/           # daftar URL
    ├── validators/       # aturan validasi input (zod)
    ├── controllers/      # urusan HTTP (req -> res)
    ├── services/         # logika bisnis
    ├── repositories/     # query database (Knex)
    └── utils/            # helper kecil (token, password, cookie, response)
```

## Alur satu request

```
Request
  → app.js (helmet, cors, json, log, rate limit)
  → routes/      : URL mana, middleware apa
  → middlewares/ : authenticate → authorize → validate
  → controllers/ : ambil input, panggil service, kirim response
  → services/    : aturan bisnis, lempar error kalau tidak sesuai
  → repositories/: query ke database
  ← kalau ada `throw` di mana pun → middlewares/error-handler.js
```

Aturan sederhana: **setiap layer hanya boleh memanggil layer di bawahnya.** Controller tidak boleh query DB, repository tidak boleh tahu soal `req`/`res`.

## Kalau error, perbaikinya di mana?

Di mode `development`, response error 500 punya `debug.location` yang menunjukkan file & baris penyebabnya. Semua error juga tercatat di `storage/logs/error-YYYY-MM-DD.log`.

| Gejala | Kemungkinan penyebab | Cek file |
|---|---|---|
| Server tidak mau start, muncul "File .env tidak valid" | Variabel env kosong/salah | `.env`, aturan di `src/config/env.js` |
| "Gagal konek ke database" | DB belum jalan / DB_* salah / database belum dibuat | `.env` bagian DATABASE |
| `relation "xxx" does not exist` | Migration belum jalan / nama tabel salah | `npm run migrate`, lalu `src/repositories/` |
| 422 "Data yang dikirim tidak valid" | Input tidak sesuai aturan | `src/validators/*.validator.js` |
| 401 "Silakan login terlebih dahulu" | Header `Authorization: Bearer <token>` tidak dikirim | Frontend / Postman |
| 401 "Token sudah kedaluwarsa" | Access token habis (15 menit) | Panggil `POST /api/auth/refresh` |
| 403 Forbidden | Role user tidak diizinkan | `authorize(...)` di `src/routes/*.routes.js` |
| 403 "Origin ... tidak diizinkan oleh CORS" | Domain frontend belum didaftarkan | `CORS_ORIGINS` di `.env` |
| 404 "Endpoint ... tidak ditemukan" | URL salah / router belum didaftarkan | `src/routes/index.js` |
| 409 "Email sudah terdaftar" | Data duplikat (aturan bisnis) | `src/services/` |
| 429 Terlalu banyak request | Kena rate limit | `RATE_LIMIT_*` di `.env` |
| 500 dengan `debug.location` | Bug di kode | Buka file & baris di `debug.location` |

## Unit test

Unit test mengecek **satu function** dengan beberapa **skenario** (input → hasil yang diharapkan). Dependency seperti repository diganti versi palsu (*mock*), jadi tidak butuh database.

```bash
npm test             # jalankan semua test sekali
npm run test:watch   # jalan ulang otomatis setiap file berubah
```

### Lokasi file

Struktur `tests/unit/` mengikuti `src/`:

```
src/services/auth.service.js  →  tests/unit/services/auth.service.test.js
src/utils/token.js            →  tests/unit/utils/token.test.js
```

### Contoh menulis test

```js
import { describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '../../../src/errors/app-error.js';
import * as productRepository from '../../../src/repositories/product.repository.js';
import { getProduct } from '../../../src/services/product.service.js';

// Repository diganti versi palsu, jadi tidak butuh database
vi.mock('../../../src/repositories/product.repository.js');

describe('getProduct', () => {
  it('produk tidak ditemukan', async () => {
    // Arrange: atur hasil palsu dari repository
    vi.mocked(productRepository.findProductById).mockResolvedValue(undefined);

    // Act & Assert
    await expect(getProduct(99)).rejects.toThrow(NotFoundError);
  });

  it('produk ditemukan', async () => {
    // Arrange
    vi.mocked(productRepository.findProductById).mockResolvedValue({ id: 1, name: 'Kopi' });

    // Act
    const result = await getProduct(1);

    // Assert
    expect(result).toEqual({ id: 1, name: 'Kopi' });
  });
});
```

Aturan sederhana:

- Satu `describe` per function, satu `it` per skenario
- Minimal test jalur sukses dan setiap `throw` di function itu
- Mock otomatis di-reset tiap test (`mockReset: true` di `vitest.config.js`), jadi tiap test mulai bersih
- Env khusus test (secret JWT, dll.) diatur di `vitest.config.js`, tidak butuh file `.env`

### Contoh yang sudah ada

- `tests/unit/services/auth.service.test.js`: mock repository, test error & sukses, cek `toHaveBeenCalledWith`
- `tests/unit/utils/token.test.js`: fake timer (`vi.useFakeTimers`)
- `tests/unit/utils/response.test.js`: object `res` palsu

### Cheat sheet Vitest

| Tujuan | Kode |
|---|---|
| Atur hasil mock (async) | `vi.mocked(repo.fn).mockResolvedValue(data)` |
| Cek mock dipanggil dengan argumen tertentu | `expect(repo.fn).toHaveBeenCalledWith(arg)` |
| Cek mock tidak dipanggil | `expect(repo.fn).not.toHaveBeenCalled()` |
| Cek nilai sama persis | `expect(result).toEqual({ ... })` |
| Cek sebagian isi object | `expect(result).toMatchObject({ ... })` |
| Cek function async melempar error | `await expect(fn()).rejects.toThrow(NotFoundError)` |
| Cek function biasa melempar error | `expect(() => fn()).toThrow('pesan')` |

## Bekerja dengan Claude Code

`CLAUDE.md` berisi aturan project: struktur layer, penamaan, dan **wajib menulis unit test setiap kali membuat function baru**. Claude Code membaca file ini otomatis.

## Daftar endpoint

| Method | URL | Akses | Keterangan |
|---|---|---|---|
| GET | `/api/health` | Publik | Cek server hidup |
| POST | `/api/auth/register` | Publik | `{ name, email, password }` |
| POST | `/api/auth/login` | Publik | `{ email, password }` → `accessToken` + cookie refresh |
| POST | `/api/auth/refresh` | Cookie | Tukar refresh token → access token baru |
| POST | `/api/auth/logout` | Cookie | Hapus sesi |
| GET | `/api/auth/me` | Login | Profil user yang login |
| GET | `/api/users?page=1&perPage=10` | Admin | Daftar user (contoh RBAC) |

Format response selalu sama:

```json
{ "success": true, "message": "OK", "data": {}, "meta": {} }
{ "success": false, "message": "Data yang dikirim tidak valid", "errors": [{ "field": "email", "message": "..." }] }
```

## Cara menambah module baru (contoh: `product`)

1. **Migration**: `npm run migrate:make create_products_table`, isi `up` & `down`, lalu `npm run migrate`
2. **Validator**: `src/validators/product.validator.js` (aturan input)
3. **Repository**: `src/repositories/product.repository.js` (query saja)
4. **Service**: `src/services/product.service.js` (aturan bisnis, `throw new NotFoundError(...)`)
5. **Controller**: `src/controllers/product.controller.js` (panggil service, `sendSuccess(...)`)
6. **Routes**: `src/routes/product.routes.js`, lalu daftarkan di `src/routes/index.js`:
   ```js
   apiRouter.use('/products', productRouter);
   ```

Contoh paling mudah untuk ditiru: module `user` (`user.routes.js` → `user.controller.js` → `user.service.js` → `user.repository.js`).

## Konvensi penamaan

| Hal | Aturan | Contoh |
|---|---|---|
| File | kebab-case + jenis layer | `user.service.js`, `refresh-token.repository.js` |
| Fungsi | camelCase, diawali kata kerja | `findUserByEmail`, `createUser` |
| `find*` | boleh mengembalikan `undefined` | `findUserById` |
| `get*` | harus ada hasil, kalau tidak `throw` | `getProfile` |
| Boolean | awalan `is/has/can` | `isPasswordMatch`, `hasAccess` |
| Konstanta | UPPER_SNAKE_CASE | `SALT_ROUNDS`, `ROLES.ADMIN` |
| Kolom DB | snake_case | `password_hash`, `created_at` |

## Log

- Lokasi: `storage/logs/`
- Rotasi: 1 file per hari, file lebih tua dari `LOG_RETENTION_DAYS` (default 14 hari) dihapus otomatis
- `app-*.log`: semua request & info. `error-*.log`: khusus error
- Di development, log juga tampil di terminal
