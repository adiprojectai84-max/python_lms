# Belajar Python for Data Science

LMS interaktif berbahasa Indonesia: 14 modul dan 55 materi, dari dasar Python sampai machine learning. Progres, nilai kuis, dan log login tersimpan di database.

- **Belajar**: setiap contoh kode punya tombol Salin dan output asli, plus dataset yang bisa diunduh.
- **Latihan dan kuis** di akhir setiap modul. Kuis dinilai di server, jadi kunci jawabannya tidak ikut terkirim bersama soal.
- **Progres per akun**: persentase keseluruhan dan per level, grafik, dan estimasi waktu belajar.
- **Log Akses** khusus admin: setiap login tercatat otomatis dalam WIB, dengan pencarian email dan filter tanggal.

Dibuat dengan Next.js, Tailwind CSS, Supabase, Recharts, dan Lucide.

## 1. Siapkan Supabase

1. Buat proyek di [supabase.com](https://supabase.com/dashboard). Pilih region **Singapore**, supaya dekat dengan pengguna di Indonesia dan dengan server di `vercel.json`.
2. Buka **SQL Editor**, tempel seluruh isi [`supabase/migrations/20261224000000_init.sql`](supabase/migrations/20261224000000_init.sql), lalu klik **Run**. Cukup sekali.
3. Buka **Authentication > URL Configuration**:
   - **Site URL**: alamat situsmu, misalnya `https://nama-proyek.vercel.app`. Selama masih di komputer sendiri, isi `http://localhost:3000`.
   - **Redirect URLs**: tambahkan `http://localhost:3000/**` dan `https://nama-proyek.vercel.app/**`.
4. Tentukan cara email konfirmasi dikirim. Email bawaan Supabase hanya untuk uji coba: [hanya terkirim ke anggota tim proyek dan dibatasi 2 email per jam](https://supabase.com/docs/guides/auth/auth-smtp). Pilih salah satu:
   - **Untuk situs publik**: pasang SMTP sendiri di **Authentication > Emails > SMTP Settings**, dan matikan pelacakan tautan (*link tracking*) di layanan emailnya.
   - **Untuk mencoba cepat**: matikan **Confirm email** di **Authentication > Sign In / Providers > Email**. Orang langsung masuk setelah mendaftar, tetapi emailnya tidak terbukti miliknya, dan "Lupa password" hanya berfungsi untuk anggota tim.

Proyek gratis Supabase [dijeda setelah satu minggu tanpa aktivitas](https://supabase.com/docs/guides/platform/free-project-pausing), dan bisa diaktifkan lagi dari dashboard.

## 2. Jalankan di komputer

Butuh [Node.js](https://nodejs.org) versi 22 atau lebih baru.

```bash
npm install
cp .env.example .env.local   # lalu isi kedua nilainya
npm run dev
```

Buka <http://localhost:3000>. Isi `.env.local` berasal dari Supabase:

| Nama | Isi |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_...`) |

Keduanya memang terlihat di browser, dan datanya dijaga oleh Row Level Security. Jangan pernah memakai secret key atau `service_role` di proyek ini.

## 3. Jadikan akunmu admin

Daftar dulu lewat situs, lalu jalankan ini di SQL Editor dengan emailmu:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'kamu@example.com');
```

Muat ulang halaman, dan menu **Log Akses** akan muncul. Role hanya bisa diubah dari sini, tidak dari situs.

## 4. Deploy ke Vercel

1. Push folder ini ke GitHub.
2. Di [vercel.com/new](https://vercel.com/new), impor repositorinya.
3. Isi kedua variabel di atas pada **Environment Variables**, lalu klik **Deploy**. Kalau nilainya diubah belakangan, lakukan **Redeploy**.
4. Masukkan alamat situsnya ke **Site URL** dan **Redirect URLs** di Supabase (langkah 1.3).

## Struktur

```
app/(auth)/        masuk, daftar, lupa password
app/(app)/         halaman setelah login, dan actions.ts (simpan progres, nilai kuis)
app/auth/callback  tujuan tautan dari email
components/        bagian tampilan
content/           materi, satu berkas Markdown per modul
lib/               sesi login, kurikulum, progres, klien Supabase
proxy.ts           memperbarui sesi dan mengarahkan tamu ke halaman masuk
public/data/       dataset latihan (fiktif)
scripts/           membuat dataset, menjalankan contoh kode
supabase/          tabel, hak akses, dan pencatatan login
```

Pencatatan login dilakukan oleh trigger di database, bukan oleh situs. Karena itu log tidak bisa dilewati atau dipalsukan dari browser, dan admin pun hanya bisa membacanya.

## Mengubah materi

Setiap berkas di `content/` adalah satu modul. Nama berkasnya `NN-alamat.md`, dan `NN` menentukan urutannya.

````markdown
---
title: Judul Modul
level: 1
summary: Satu kalimat penjelasan.
---

# Judul materi {#alamat-materi 10}

Angka 10 adalah perkiraan menit. Isinya Markdown biasa.

```python
print(1 + 1)
```

# Latihan

Soalnya.

## Solusi

Jawabannya.

# Kuis

## Pertanyaannya?

- [ ] Pilihan salah
- [x] Pilihan benar

> Penjelasan yang muncul setelah dijawab.
````

Jangan mengubah alamat modul atau materi yang sudah dipakai, karena progres siswa disimpan dengan alamat itu.

Output dan grafik di materi tidak ditulis tangan. Setelah mengubah kode, jalankan skrip ini (butuh [uv](https://docs.astral.sh/uv/)) untuk mengisi ulang keduanya:

```bash
uv run scripts/run_content.py          # semua modul
uv run scripts/run_content.py 08       # modul 08 saja
uv run scripts/run_content.py --check  # hanya memeriksa
```

## Perintah lain

```bash
npm run lint        # periksa gaya kode
npm run typecheck   # periksa tipe
npm run build       # build produksi
```
