# Aturan project (untuk Claude Code)

Backend Express 5 + Knex (PostgreSQL), JavaScript ESM. Kode harus mudah dibaca oleh developer pemula: sederhana, konsisten, dan diberi komentar singkat dalam bahasa Indonesia yang menjelaskan *kenapa*, bukan *apa*.

## Struktur & layer

Alur request: `routes → middlewares → controllers → services → repositories`. Setiap layer hanya boleh memanggil layer di bawahnya.

- `routes/`: daftar URL + middleware. Daftarkan router baru di `routes/index.js`.
- `validators/`: schema zod untuk body/params/query, dipasang lewat `validate({ body, params, query })`.
- `controllers/`: hanya urusan HTTP. Ambil input dari `req.validated`, panggil service, balas dengan `sendSuccess()`. Tanpa try/catch, tanpa query DB.
- `services/`: logika bisnis. Tidak tahu soal `req`/`res`. Gagal → `throw` class dari `errors/app-error.js`.
- `repositories/`: hanya query Knex. Tanpa logika bisnis.
- `config/`: satu-satunya tempat membaca env (`config/env.js`). Jangan pakai `process.env` di tempat lain.
- `utils/`: helper kecil yang murni dan bisa dipakai ulang.

## Konvensi

- File kebab-case + jenis layer: `product.service.js`, `refresh-token.repository.js`.
- Function camelCase, diawali kata kerja. `find*` boleh mengembalikan `undefined`, `get*` harus ada hasil atau `throw`.
- Boolean diawali `is/has/can`. Konstanta UPPER_SNAKE_CASE. Kolom DB snake_case.
- Maksimal 3 parameter. Lebih dari itu, pakai object (`createUser({ name, email, role })`).
- Named export saja, tanpa `export default` (kecuali file config yang memang butuh).
- Pakai `logger` dari `config/logger.js`, jangan `console.log`. Jangan pernah log password/token.
- Tidak ada magic number/string: jadikan konstanta.

## WAJIB: unit test untuk setiap function baru

Setiap kali membuat atau mengubah function yang di-export di `src/services/` atau `src/utils/`, tulis unit test-nya (Vitest):

1. Lokasi file test mengikuti struktur `src/`: `src/services/product.service.js` → `tests/unit/services/product.service.test.js`.
2. Satu `describe` per function, satu `it` per skenario. Judul `it` menjelaskan kondisinya, misal `it('produk tidak ditemukan', ...)`.
3. Wajib mencakup jalur sukses dan setiap `throw` di function itu.
4. Mock repository/service lain dengan `vi.mock('<path>')`, lalu atur hasilnya dengan `vi.mocked(repo.fn).mockResolvedValue(...)`. Mock otomatis di-reset tiap test (`mockReset` di `vitest.config.js`).
5. Susun isi test dengan pola Arrange → Act → Assert.
6. Sebelum menyatakan selesai, jalankan `npm test` dan pastikan semua lolos.

Contoh: `tests/unit/services/auth.service.test.js`.

## Module baru

Urutan: migration → validator → repository → service (+ unit test) → controller → routes → daftarkan di `routes/index.js`. Contoh paling sederhana untuk ditiru: module `user`.

## Perintah

- `npm run dev`: jalankan server (auto restart)
- `npm test`: jalankan semua unit test
- `npm run migrate`, `npm run migrate:rollback`, `npm run migrate:make <nama>`, `npm run seed`
