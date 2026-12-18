# Article Dashboard

Jawaban Test Frontend Sharing Vision 2023: dashboard article dengan React (Vite, React Router) dan Tailwind CSS.

Frontend ini tidak punya database. Semua data diambil dan disimpan lewat API di [sharing-vision-backend](https://github.com/sandirr/sharing-vision-backend).

## Menjalankan

Jalankan backend lebih dulu, lalu (butuh Node.js 20.19 ke atas):

```bash
npm install
npm run dev
```

Buka http://localhost:8001.

Backend belum mengizinkan CORS, jadi aplikasi memanggil `/api/...` dan server Vite meneruskannya ke backend. Alamat backend bisa diganti lewat environment variable `API_URL` (bawaan: `http://127.0.0.1:8000`).

Untuk versi produksi, `npm run build` menghasilkan folder `dist/`. `npm run preview` menjalankannya dengan penerusan `/api` yang sama. Kalau memakai web server lain, teruskan `/api/*` ke backend (tanpa awalan `/api`) dan arahkan semua alamat lain ke `index.html`.

## Halaman

- **All Posts:** tab Published, Drafts, dan Trashed, masing-masing dengan tombol edit dan thrash.
- **Add New / Edit:** form Title, Content, dan Category dengan tombol Publish dan Draft.
- **Preview:** tampilan blog untuk article yang sudah terbit, 5 per halaman.

## Test

```bash
npm test
```

Test memakai backend tiruan, jadi tidak butuh backend atau MySQL.

