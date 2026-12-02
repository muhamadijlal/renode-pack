# Frontend: React + Vite + Redux Toolkit + axios + Tailwind

Halaman login, register, dashboard, dan contoh halaman khusus admin. Terhubung ke backend dari template yang sama.

## Cara menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
```

Pastikan backend sudah jalan di `http://localhost:3000`. Saat development, semua request ke `/api` diteruskan Vite ke backend (lihat `vite.config.js`), jadi tidak perlu pusing soal CORS.

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan mode development |
| `npm run build` | Build untuk production (hasil di `dist/`) |
| `npm run preview` | Coba hasil build |

## Struktur folder

```
frontend/src/
├── main.jsx              # titik masuk: pasang AuthProvider & router
├── config/env.js         # baca env VITE_*
├── constants/roles.js    # daftar role (sama dengan backend)
├── lib/http-client.js    # instance axios + interceptor token & refresh otomatis
├── services/             # fungsi pemanggil API (auth.service.js, user.service.js)
├── store/                # state global Redux Toolkit
│   ├── index.js          #   configureStore, daftar semua slice
│   └── slices/           #   satu file = satu bagian state (auth-slice.js)
├── hooks/                # custom hook (use-form-submit.js)
├── routes/               # daftar halaman & penjaga halaman (ProtectedRoute)
├── components/           # komponen yang dipakai ulang
└── pages/                # satu file = satu halaman
```

## Alur data

```
pages/  → useSelector() ambil state, dispatch() kirim action
store/slices/ → thunk panggil services/, reducer ubah state
services/ → panggil httpClient (lib/http-client.js)
httpClient → tempel token, kirim ke backend, kalau 401 refresh otomatis lalu ulangi
```

Komponen **tidak pernah** memanggil axios langsung, selalu lewat `services/`. Kalau URL API berubah, cukup ubah satu file.

## State management (Redux Toolkit)

Install extension **Redux DevTools** di Chrome. Di sana kelihatan setiap action yang terjadi (misal `auth/login/pending` → `auth/login/fulfilled`) dan isi state sebelum/sesudahnya. Ini cara paling cepat belajar Redux.

Alur Redux:

```
Komponen --dispatch(action)--> Reducer --ubah--> State --useSelector--> Komponen re-render
                 \--thunk (async, panggil API)--/
```

Pakai di komponen:

```js
const user = useSelector(selectUser);          // ambil state
const dispatch = useDispatch();
dispatch(logout());                            // kirim action
await dispatch(login(credentials)).unwrap();   // unwrap = lempar error kalau gagal
```

Membuat slice baru (misal `store/slices/cart-slice.js`):

```js
import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    itemAdded(state, action) {
      state.items.push(action.payload); // boleh "mutasi", Redux Toolkit pakai Immer
    },
    cartCleared(state) {
      state.items = [];
    },
  },
});

export const { itemAdded, cartCleared } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;
export const selectCartItems = (state) => state.cart.items;
```

Lalu daftarkan di `store/index.js`: `reducer: { auth: authReducer, cart: cartReducer }`.

Kapan pakai Redux? Hanya untuk state yang dipakai **banyak halaman** (user login, keranjang, tema). State yang cuma dipakai satu komponen (isi input, buka/tutup modal) cukup `useState`.

## Kenapa axios?

`fetch` bawaan browser sudah cukup untuk request sederhana, tapi axios punya **interceptor**: logika tempel token, refresh token otomatis, dan format error cukup ditulis sekali di `lib/http-client.js`.

## Cara login bekerja

1. Login → backend mengirim `accessToken` (disimpan di memori) + refresh token (cookie httpOnly)
2. Setiap request, `accessToken` ditempel otomatis
3. Token habis (401) → `http-client.js` memanggil `/auth/refresh`, lalu mengulangi request
4. Halaman di-refresh → thunk `restoreSession` di `store/slices/auth-slice.js` memulihkan sesi lewat `/auth/refresh`

## Kalau error, perbaikinya di mana?

| Gejala | Cek |
|---|---|
| "Tidak bisa terhubung ke server" | Backend belum jalan / `VITE_PROXY_TARGET` di `.env` salah |
| Setelah refresh halaman langsung ke /login | Cookie refresh tidak terkirim: cek `withCredentials` di `lib/http-client.js` dan `CORS_ORIGINS` backend |
| Halaman admin selalu ke /forbidden | Role user bukan admin, atau `constants/roles.js` beda dengan backend |
| Halaman baru 404 | Belum didaftarkan di `routes/app-router.jsx` |
| State tidak berubah | Cek action-nya di Redux DevTools: apakah ter-dispatch? Apakah reducer/`extraReducers` menangani action itu? |
| Error "could not find react-redux context value" | Komponen dirender di luar `<Provider>` (cek `main.jsx`) |
| Data API salah/kosong | Cek fungsi di `services/`, lalu tab Network di DevTools browser |

## Menambah halaman baru

1. Buat `src/pages/product-page.jsx`
2. (Kalau butuh API) buat `src/services/product.service.js`
3. Daftarkan di `src/routes/app-router.jsx`, di dalam `ProtectedRoute` kalau wajib login

## Production

Isi `VITE_API_BASE_URL` dengan URL backend lengkap (misal `https://api.domainkamu.com/api`), tambahkan domain frontend ke `CORS_ORIGINS` di backend, lalu `npm run build`.
