# JobFlow Tracker Data Model

## Model saat ini

Sistem ini mendukung banyak akun. Supabase Auth menyimpan kredensial di `auth.users`; `accounts` menyimpan profil aplikasi; `applications` menyimpan lamaran; dan `payments` mencatat transaksi. Relasinya satu akun ke banyak lamaran dan banyak payment.

```mermaid
erDiagram
    AUTH_USERS ||--|| ACCOUNTS : profile
    AUTH_USERS ||--o{ APPLICATIONS : owns
    ACCOUNTS ||--o{ PAYMENTS : has
    AUTH_USERS {
        uuid id PK
        string email
    }
    ACCOUNTS {
        uuid id PK,FK
        string display_name
        string avatar_url
        timestamptz created_at
        timestamptz updated_at
    }
    APPLICATIONS {
        uuid id PK
        uuid user_id FK
        int legacy_no
        string company
        string role
        string status
        string process
        date deadline
        string source
        string link
        string file
        string notes
        timestamptz created_at
        timestamptz updated_at
    }
    PAYMENTS {
        uuid id PK
        uuid account_id FK
        uuid reference UK
        string provider
        string provider_payment_id
        string product_code
        bigint amount_minor
        string currency
        string status
        string checkout_url
        jsonb metadata
        timestamptz paid_at
        timestamptz created_at
        timestamptz updated_at
    }
```

`auth.users` dikelola Supabase. `accounts.id` memakai UUID yang sama dengan `auth.users.id` dan dibuat otomatis oleh trigger signup; email tetap dikelola Auth agar tidak ada salinan yang bisa berbeda. `applications.user_id` tetap langsung menunjuk ke Auth untuk menjaga kompatibilitas dengan dashboard yang sudah ada. `payments.account_id` menunjuk ke profil akun.

Tabel profil, pembayaran, serta trigger signup dibuat oleh [`20261001000000_accounts_and_payments.sql`](../supabase/migrations/20261001000000_accounts_and_payments.sql). Tabel lamaran tetap dibuat oleh migration awal.

| Kolom | Tipe | Aturan/pemakaian |
|---|---|---|
| `id` | UUID | Primary key; stabil untuk edit dan hapus |
| `user_id` | UUID | FK ke `auth.users.id`; default `auth.uid()`; pemilik row |
| `legacy_no` | Integer, nullable | Nomor dari CSV lama; bukan ID aplikasi baru |
| `company`, `role` | Text | Wajib; dipakai search dan tabel |
| `status` | Text + CHECK | Nilai cocok dengan enum status dashboard |
| `process` | Text + CHECK | Nilai cocok dengan pipeline dashboard |
| `deadline` | Date | Wajib; dipakai urutan dan indeks due date |
| `source` | Text + CHECK | Sumber lamaran yang dikenal dashboard |
| `link`, `file`, `notes` | Text nullable | Opsional; UI menormalkan `null` menjadi string kosong |
| `created_at`, `updated_at` | Timestamptz | Audit dasar; `updated_at` diperbarui oleh trigger |

Nomor lama hanya unik dalam akun masing-masing: `unique (user_id, legacy_no)`. `legacy_no` boleh kosong untuk row baru, sementara UUID tetap menjadi key permanen. Semua kolom, CHECK constraint, trigger, dan policy ada di [`../supabase/migrations/20260928000000_initial_schema.sql`](../supabase/migrations/20260928000000_initial_schema.sql).

## Isolasi akun

RLS aktif untuk seluruh operasi. Policy select/update/delete mensyaratkan `auth.uid() = user_id`; policy insert memeriksa syarat yang sama. Akun baru tidak melihat data akun lain. Impor CSV 500 baris memberi seluruh row ke akun yang sedang login karena file CSV tidak memiliki informasi pemilik.

Indeks query utama memakai awalan `user_id` agar tetap terisolasi dan efisien:

- `(user_id, deadline)` untuk urutan serta ringkasan deadline.
- `(user_id, status)` untuk ringkasan status dan filter.
- `(user_id, source)` untuk grafik efektivitas platform.
- Unique `(user_id, legacy_no)` untuk impor ulang yang idempotent.

Policy `accounts` membatasi baca/edit profil pada `id = auth.uid()` dan hanya memberi hak update ke `display_name`/`avatar_url`. Policy `payments` hanya mengizinkan pemilik membaca riwayat. Client `authenticated` tidak mendapat hak insert/update/delete pada payment; payment harus dibuat atau diperbarui server-side setelah konfirmasi dari payment provider.

Payment menyimpan `amount_minor` sebagai integer satuan terkecil mata uang, `currency` ISO tiga huruf, `provider` dan ID transaksi provider, `product_code`, `status`, waktu lunas, serta metadata JSON non-kartu. Status tervalidasi CHECK constraint. Unique index `(provider, provider_payment_id)` mencegah transaksi provider yang sama tercatat dua kali.

## Batas skala dan evolusi

Model ini cocok dengan aplikasi personal saat ini dan tidak membatasi jumlah user. Setiap user dapat memiliki banyak lamaran; banyak user berbagi struktur tabel yang sama tetapi tidak berbagi row. Dashboard sekarang mengambil seluruh row milik satu akun agar chart dan filter client dapat dihitung. Bila volume per akun tumbuh besar, langkah scale-up berikutnya adalah server-side pagination/filter/search dan query agregat untuk chart, bukan membuat tabel per user.

Tambahkan tabel hanya saat fitur memerlukannya:

- `application_events` untuk histori perubahan status/tahapan dan audit timeline.
- Metadata lampiran terpisah + Supabase Storage jika file benar-benar diunggah; saat ini `file` hanya nama/path spreadsheet.
- `workspaces` dan `workspace_members` jika kelak produk mendukung berbagi lamaran atau akun tim. Untuk aplikasi job seeker individual, `user_id` langsung lebih sederhana dan aman.
- Tabel subscription terpisah jika pembayaran berulang benar-benar diaktifkan; tabel `payments` saat ini hanya ledger transaksi, bukan penentu hak akses berlangganan.