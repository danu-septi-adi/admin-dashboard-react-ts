# Compastian Group — AI Command Dashboard (React 19 + TypeScript + Vite)

**[English](./README.md) · [Bahasa Indonesia](./README.id.md)**

Dashboard kendali untuk memantau GMV, tren penjualan, rekomendasi produk AI, deteksi anomali, katalog produk, dan kesehatan microservices dalam ekosistem **Compastian Group**.

## Tampilan (4 Viewport • `overflow=0px`)

| Desktop (`1440×900`) | Laptop (`1024×768`) |
| :---: | :---: |
| ![Desktop](./docs/screenshots/desktop.jpg) | ![Laptop](./docs/screenshots/laptop.jpg) |
| **Tablet (`768×1024`)** | **Mobile (`390×844` • Menu Burger)** |
| ![Tablet](./docs/screenshots/tablet.jpg) | ![Mobile](./docs/screenshots/mobile.jpg) |

## Fitur Utama

- **Super Global Admin Panel (`TeamAccessPanel.tsx`):** Khusus akun `super_admin` untuk membuat anggota Team Compastian baru, mengatur izin akses tiap platform, dan menghapus akun tim.
- **Settings Khusus Team:** Pengaturan endpoint & mode `standalone` / `integrated` hanya dapat dibuka setelah login sebagai anggota Team Compastian yang punya izin `command_dashboard`.
- **Tabel Katalog dengan Pagination:** Dilengkapi pencarian instan (nama, SKU, kategori), filter gratis/berbayar, filter kategori, container scroll dengan header sticky, dan pilihan `10 / 25 / 50` baris.
- **Navbar Terpisah:** Indicator bar status (`AI`, `Catalog`, `Mode`) diletakkan terpisah di atas navbar, dan navigasi mobile otomatis masuk ke tombol burger.
- **SEO, GEO & OG Image:** Sudah menyertakan `og-image.jpg` (`1200×630`), `favicon.ico`, `apple-touch-icon.png`, meta GEO Surabaya (`ID-JI`), JSON-LD `WebApplication`, dan `robots.txt`.

## Cara Menjalankan

### Opsi A — Dengan Docker
```bash
git clone https://github.com/danu-septi-adi/admin-dashboard-react-ts.git
cd admin-dashboard-react-ts
docker network create compastian_mesh
docker compose up -d --build
```

### Opsi B — Tanpa Docker (Node.js 20+)
```bash
git clone https://github.com/danu-septi-adi/admin-dashboard-react-ts.git
cd admin-dashboard-react-ts
npm install
npm run build
npm run preview -- --port 5173 --strictPort
```

## Akun Demo (Password: `demo1234`)
- Super Global Admin: `superadmin@compastian.com`
- Team Ops: `team@compastian.com`
- Pembeli & penjual umum ditolak login ke dashboard ini (`HTTP 403`).

## Lisensi
MIT License © 2026 **Danu Septi Adi (Compastian Group)**.
