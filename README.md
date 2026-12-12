# NGOMONG AI — GitHub Pages edition

Paket ini disiapkan khusus untuk hosting **GitHub Pages**. Tampilan web tetap statis di GitHub Pages; layanan AI berjalan melalui Cloudflare Worker agar API Key tidak pernah ditaruh di repository publik.

## Isi folder
- `index.html`, `style.css`, `app.js` — website dan interaksi robot
- `.nojekyll` — konfigurasi sederhana GitHub Pages
- `worker/worker.js`, `worker/wrangler.toml` — backend AI terpisah untuk Cloudflare Workers

## 1. Upload ke GitHub Pages
1. Buat repository GitHub bernama `ngomong-ai` dengan visibility **Public**.
2. Upload isi folder ini ke root repository (pastikan `index.html` berada langsung di root).
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu Save.
5. Tunggu URL GitHub Pages muncul.

## 2. Pasang backend AI di Cloudflare Workers
GitHub Pages tidak menjalankan kode server. Karena itu, backend AI harus ditempatkan di layanan server terpisah.
1. Buat Worker baru di dashboard Cloudflare Workers & Pages.
2. Salin isi `worker/worker.js` ke editor Worker, lalu deploy.
3. Pada pengaturan Worker, tambahkan secret bernama `OPENAI_API_KEY` berisi API key OpenAI. Jangan pernah menaruh key di file website atau GitHub.
4. Atur variable `OPENAI_MODEL` ke model yang tersedia untuk API account kamu (default starter: `gpt-4.1-mini`).
5. Atur variable `ALLOWED_ORIGIN` ke alamat GitHub Pages kamu, misalnya `https://USERNAME.github.io` atau `https://USERNAME.github.io/ngomong-ai` sesuai URL situsmu. Jangan gunakan `*` untuk situs publik permanen.
6. Salin URL Worker yang berakhiran `workers.dev`.

## 3. Hubungkan website ke Worker
Buka `app.js`, cari teks:
`https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev/chat`
Ganti dengan URL Worker kamu yang diakhiri `/chat`, lalu commit perubahan ke GitHub. Tunggu Pages selesai deploy ulang.

## Fitur
- Pilihan persona Friendly, Sopan, Gen Z, dan Pemarah (gaya kesal bercanda, tetap sopan).
- Riwayat chat dan pilihan persona tersimpan di browser.
- Input suara dan balasan suara memakai fitur browser; dukungan bergantung browser/perangkat.
- Tampilan responsif untuk laptop dan HP.

## Catatan keamanan dan biaya
- Jangan pernah commit API Key ke repository Public, HTML, CSS, atau JavaScript.
- API OpenAI dapat menimbulkan biaya pemakaian. Minta bantuan orang tua/wali untuk pengaturan akun dan pembayaran.
- Batasi penggunaan Worker bila situs dibagikan ke publik; CORS bukan sistem autentikasi dan tidak mencegah orang lain memanggil endpoint.
- Jangan membagikan secret atau API Key kepada siapa pun.
