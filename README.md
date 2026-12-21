# Solution Corp Store

![CI](https://github.com/AdamPerdana/solutioncorp-store/actions/workflows/ci.yml/badge.svg)

Web toko PT Solution Corp Indonesia, distributor sterno gel dan sterno kaleng
untuk hotel, restoran, dan katering. Pembeli pilih produk, isi data, lalu
pesanan langsung terkirim ke WhatsApp admin. Ada halaman admin buat kelola
produk dan pantau pesanan masuk.

**Live:** [solutioncorp.id](https://solutioncorp.id)

![Beranda](screenshots/home.png)

<p>
  <img src="screenshots/produk.png" width="49%" alt="Halaman produk" />
  <img src="screenshots/checkout.png" width="49%" alt="Checkout" />
</p>

<p>
  <img src="screenshots/admin-produk.png" width="49%" alt="Admin produk" />
  <img src="screenshots/admin-leads.png" width="49%" alt="Admin pesanan masuk" />
</p>

<img src="screenshots/home-hp.png" width="260" alt="Beranda di HP" />

## Fitur

- **Toko**: katalog produk, halaman detail dengan spesifikasi, keranjang (tanpa login), checkout ke WhatsApp
- **Admin** (`/admin`): ringkasan pengunjung & pesanan, kelola produk + upload foto, daftar pesanan masuk (leads) dengan tanda sudah di-follow up, kelola akun admin
- **SEO**: sitemap otomatis dari database, robots.txt, preview link (Open Graph) waktu dibagi di WhatsApp

## Tech stack

- **App**: Next.js 16 (App Router, Server Actions), TypeScript, MUI
- **Database**: Prisma 7, MySQL
- **Auth admin**: JWT (jose) di cookie httpOnly, password bcrypt
- **Test**: Vitest
- **Deploy**: Docker (standalone), Cloudflare Tunnel, GitHub Actions (CI)

## Keputusan teknis

- **Checkout lewat WhatsApp, bukan payment gateway.** Pembelinya kebanyakan usaha dan ongkir dihitung manual, jadi admin konfirmasi dulu lewat chat. Pesanan tetap disimpan di database dengan nomor `SC-xxxx` biar bisa dilacak.
- **Harga diambil ulang dari database waktu checkout**, bukan dari keranjang di browser. Jadi harga ga bisa diakalin lewat browser.
- **Rate limit per IP asli dari Cloudflare**: login admin 3x per 30 menit, checkout 3x per jam. Checkout baru dihitung setelah form valid, jadi salah isi form ga ngabisin jatah.
- **Login admin dicek 2 lapis**: di `proxy.ts` untuk semua `/admin`, dan di tiap halaman & server action admin.
- **Foto produk disimpan di disk** (volume Docker), bukan di repo. Nama file dicek ketat waktu disajikan biar file lain ga bisa diintip, dan foto lama otomatis dihapus kalau produk dihapus atau fotonya diganti.
- **Alamat produk sama dengan web lama** (`/product/<slug>`), jadi link lama di Google dan yang pernah dibagi pelanggan tetap jalan.
- **Image Docker mode standalone** (sekitar 180 MB) sesuai rekomendasi Next.js. Migration jalan otomatis tiap container start.
- **`/api/health` ikut ngecek database**, dipakai healthcheck Docker dan Uptime Kuma.

## Struktur folder

```
prisma/                schema & migration database
scripts/               create-admin
src/
  proxy.ts             cek login untuk /admin
  app/(store)/         halaman toko: beranda, about, produk, checkout
  app/admin/           halaman admin: login, ringkasan, produk, leads, akun
  app/api/health/      cek web + database
  app/uploads/         sajikan foto produk
  components/          komponen per bagian (product, cart, checkout, admin, layout)
  lib/                 logic: auth, produk, pesanan, rate limit, format
Dockerfile
docker-compose.prod.yml
```

## Jalanin di lokal

Butuh Node.js 22 dan MySQL 8.

```bash
npm install
cp .env.example .env          # isi sesuai tabel di bawah
npx prisma migrate dev
npx prisma generate
npm run admin:create
npm run dev                   # http://localhost:3000, admin di /admin
```

### Env

| Nama                  | Isi                                                          |
| --------------------- | ------------------------------------------------------------ |
| `DATABASE_URL`        | `mysql://USER:PASSWORD@localhost:3306/solutioncorp_store`    |
| `SHADOW_DATABASE_URL` | Database kosong khusus `migrate dev` (cuma di laptop)        |
| `SESSION_SECRET`      | Minimal 32 karakter, bikin pakai `openssl rand -base64 48`   |
| `ADMIN_WHATSAPP`      | Nomor WA penerima pesanan, format `62xxx` tanpa + dan spasi  |

## Deploy

Jalan di server sendiri pakai Docker, satu container. Database MySQL dipakai
bareng aplikasi lain (database & user sendiri), dan web dibuka ke internet
lewat Cloudflare Tunnel. Contoh env server ada di `.env.production.example`.

```bash
docker compose -f docker-compose.prod.yml up -d --build

# bikin akun admin
docker exec -it store-web node scripts/create-admin.mjs
```

## Testing & cek kode

Semua ini jalan otomatis di GitHub Actions tiap PR, termasuk build image Docker.

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
```

## Catatan

Kode ini ditampilkan untuk portofolio. Hak cipta dilindungi, tidak untuk
dipakai ulang tanpa izin.

Dibuat oleh [Adam Perdana](https://github.com/AdamPerdana).
