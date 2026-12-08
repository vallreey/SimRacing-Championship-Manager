# SimRacing Championship Manager

Aplikasi web untuk mengelola kejuaraan sim racing, seperti driver, mobil, sirkuit, jadwal race, dan hasil.

## Deskripsi pengerjaan

Pada Tugas 10, saya menyiapkan database PostgreSQL lokal dan menghubungkan REST API NestJS ke PostgreSQL menggunakan Prisma. Saya membuat model `Race` dan migrasi awal, mengganti penyimpanan array pada service dengan Prisma Client untuk operasi CRUD tanpa mengubah endpoint CRUD yang sudah ada, lalu menguji bahwa data tetap tersimpan setelah server dimulai ulang. Saya juga menambahkan endpoint statistik `GET /api/races/stats`.

**Teknologi:** React, NestJS, PostgreSQL, Prisma.

## Menjalankan aplikasi

Atur `DATABASE_URL` di `backend/.env`, lalu jalankan migrasi dan backend dari folder `backend`:

```powershell
npm install
npx prisma migrate dev
npm run start:dev
```

Jalankan frontend di terminal lain dari folder utama:

```powershell
npm install
npm run dev
```

## Screenshot tahapan

| Tahap | Bukti |
| --- | --- |
| 1. Menyiapkan PostgreSQL dan database | <img src="docs/screenshots/tahap%201.png" width="560" alt="Tahap 1: PostgreSQL dan database lokal"> |
| 2. Merancang model Prisma | <img src="docs/screenshots/tahap%202.png" width="560" alt="Tahap 2: model Prisma"> |
| 3. Menjalankan migrasi awal | <img src="docs/screenshots/tahap%203.png" width="560" alt="Tahap 3: migrasi Prisma"> |
| 4. Menghubungkan service ke Prisma | <img src="docs/screenshots/tahap%204.png" width="560" alt="Tahap 4: backend berjalan dengan Prisma"> |
| 5. Menguji CRUD dan persistensi | <img src="docs/screenshots/tahap%205%20findCreatedRace.png" width="560" alt="Tahap 5: membaca kembali race setelah server dimulai ulang"> |
| 6. Menambahkan endpoint statistik | <img src="docs/screenshots/tahap%206.png" width="560" alt="Tahap 6: endpoint statistik race"> |

<details>
<summary>Bukti tambahan operasi CRUD tahap 5</summary>

![Create race](docs/screenshots/tahap%205%20create.png)

![Update race](docs/screenshots/tahap%205%20update.png)

![Delete race](docs/screenshots/tahap%205%20delete%20%282%29.png)
</details>

## Tampilan aplikasi

| Desktop | Mobile |
| --- | --- |
| <img src="docs/screenshots/get-all-front-end.png" width="720" alt="Tampilan jadwal race pada desktop"> | <img src="docs/screenshots/tampilan-mobile.png" width="300" alt="Tampilan jadwal race pada mobile"> |
