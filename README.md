# Article Dashboard

Jawaban Test Frontend Sharing Vision 2023: dashboard article dengan Python (Django) dan Tailwind CSS.

Frontend ini tidak punya database. Semua data diambil dan disimpan lewat API di [sharing-vision-backend](https://github.com/sandirr/sharing-vision-backend).

## Menjalankan

Jalankan backend lebih dulu, lalu (butuh Python 3.10 ke atas):

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python manage.py runserver 8001
```

Buka http://127.0.0.1:8001.

Alamat backend bisa diganti lewat environment variable `API_URL` (bawaan: `http://127.0.0.1:8000`).

## Halaman

- **All Posts:** tab Published, Drafts, dan Trashed, masing-masing dengan tombol edit dan thrash.
- **Add New / Edit:** form Title, Content, dan Category dengan tombol Publish dan Draft.
- **Preview:** tampilan blog untuk article yang sudah terbit, 5 per halaman.

## Mengubah tampilan

`dashboard/static/style.css` adalah hasil build Tailwind dan sudah disertakan, jadi Node.js tidak diperlukan untuk menjalankan aplikasi. Node.js hanya diperlukan kalau mengubah class di template atau `tailwind.css`:

```bash
npm install
npm run build
```

## Test

```bash
.venv/bin/python manage.py test
```

Test memakai backend tiruan, jadi tidak butuh backend atau MySQL.

## Keputusan yang saya ambil

- **Validasi ditegakkan di backend.** Frontend menampilkan alasan penolakan dari API. Batas minimal dan penghitung karakter di form hanya membantu pengguna lebih awal.
- **Kalau backend mati**, frontend menampilkan penjelasan, dan tulisan di form tidak hilang.
- **Ikon thrash hanya memindahkan article.** Di tab Trashed ikonnya nonaktif; article bisa dikembalikan lewat Edit.
- **Belum ada login**, karena tidak diminta. Jangan dibuka ke publik apa adanya.
