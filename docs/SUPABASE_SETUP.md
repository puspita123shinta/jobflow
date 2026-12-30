# Setup Supabase

## Arsitektur

- Auth menggunakan Supabase Auth email/password dengan verifikasi email.
- PostgreSQL Supabase menjadi sumber data tunggal untuk ringkasan, chart, insight, dan tabel.
- `applications.user_id` mengikat setiap baris ke `auth.uid()`. Row Level Security (RLS) membatasi baca/tambah/edit/hapus hanya pada data milik akun aktif.
- Browser memakai `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Tidak ada service-role key di aplikasi.
- CSV lama diimpor secara eksplisit dari dashboard setelah login, dan hanya saat akun belum memiliki data. `legacy_no` menyimpan nomor baris asal; UUID tetap menjadi ID utama. Impor memakai upsert sehingga pengulangan tidak menggandakan data.

Struktur tabel, relasi multi-user, index, RLS, dan jalur scale-up dijelaskan di [`DATA_MODEL.md`](DATA_MODEL.md).

## Langkah setup

1. Di Supabase Dashboard → SQL Editor, jalankan `supabase/migrations/20260928000000_initial_schema.sql` jika belum dijalankan.
2. Jalankan migration baru `supabase/migrations/20261001000000_accounts_and_payments.sql` satu kali. Migration ini membuat profil untuk user Auth yang sudah ada dan trigger profil untuk signup berikutnya.
3. Jalankan migration `supabase/migrations/20261002000000_application_files_storage.sql` untuk membuat bucket lampiran privat dan policy akses per pengguna.
4. Di Authentication → Providers, aktifkan Email dan konfirmasi email. Di URL Configuration, tambahkan URL lokal (mis. `http://localhost:3000` atau port dev yang dipakai) dan domain production pada Redirect URLs.
5. `.env.local` sudah disiapkan. Pastikan variabelnya bernama `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; jangan membagikan nilainya.
6. Jalankan `npm run dev`, buat akun, lalu verifikasi email dan masuk.
7. Akun tanpa data akan melihat tombol **Impor 500 lamaran dari spreadsheet**. Tekan sekali untuk menyalin isi `public/applications.csv` ke tabel akun tersebut.
8. Uji tambah/edit, quick-edit status/tahapan, unggah PDF/JPEG/JPG/PNG, hapus, lalu refresh. Data seharusnya tetap sama karena dibaca dari Supabase.

## Pemecahan masalah

- Jika sign in atau sign up menampilkan `NetworkError` atau `Failed to fetch`, pastikan `NEXT_PUBLIC_SUPABASE_URL` sama persis dengan **Project URL** di Supabase Dashboard → Project Settings → API. Gunakan URL dasar proyek (`https://<project-ref>.supabase.co`), bukan URL dashboard atau endpoint REST.
- Buka URL proyek di browser atau periksa DNS untuk `<project-ref>.supabase.co`. Jika hostname tidak ditemukan, periksa kembali project ref dan pastikan proyek Supabase masih ada/aktif. VPN, DNS, firewall, atau jaringan kantor juga dapat memblokir koneksi.
- Setelah mengubah `.env.local`, hentikan lalu jalankan ulang `npm run dev`. Jangan membagikan publishable key atau secret saat meminta bantuan.
- Jika koneksi sudah berhasil tetapi login ditolak, periksa kredensial dan status verifikasi email di Supabase Auth. Pastikan juga `http://localhost:3000` (atau port yang digunakan) diizinkan pada Authentication → URL Configuration untuk tautan verifikasi.

Payment belum terhubung ke UI atau payment gateway. Saat gateway dipilih, buat payment dari server/Edge Function dan ubah status dari webhook terverifikasi; jangan memberi client hak menulis langsung ke tabel `payments`.

## Migrasi dan keamanan

CSV berisi 500 data dan kolom `no, company, role, status, process, deadline, source, link, file, notes`. Nilai `file` dari CSV lama tetap ditampilkan apa adanya; lampiran baru disimpan di bucket privat `application-files` dengan path terikat ke ID pengguna.

Publishable key memang boleh berada di browser; RLS adalah batas keamanan data. Jangan menonaktifkan RLS dan jangan memasukkan secret/service-role key ke `NEXT_PUBLIC_*` atau bundle client. Untuk production, set URL dan publishable key sebagai environment variables deployment, lalu pastikan URL callback auth production sudah di-allowlist.