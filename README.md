# English Arcade · Home untuk semua game

Website "rumah" bagi 10 game bahasa Inggris (Night Warden, Night Detective, Breaking News, Career Quest,
Debate Arena, Recipe Rush, Throwback, Squad Chat, If Deck, Pigeon Post). Siswa **login sekali**, lalu:

- progres setiap game **tersimpan di cloud (Supabase)** dan bisa dilanjutkan di perangkat lain;
- bintang ⭐ dari semua game terkumpul menjadi **mata uang stars**;
- di **Wardrobe** siswa mengubah karakter, dan di **Shop** membeli item dengan stars.

HTML, CSS, dan JavaScript murni. Tidak perlu build.

## Menjalankan di komputer

Klik dua kali **`Mainkan.bat`** → browser terbuka di **http://localhost:8700**.

## Struktur

| Folder / file | Isi |
|---|---|
| `index.html`, `style.css`, `js/hub.js` | Website Home (login, beranda, wardrobe, shop, profil) |
| `js/avatar.js` | Katalog item karakter + gambar avatar (SVG) |
| `shared/config.js` | Alamat Supabase + publishable key |
| `shared/games.js` | Daftar 10 game (judul, kunci save, jumlah level) |
| `shared/cloud.js` | Login, dompet stars, shop, dan **sinkronisasi save** — dipakai Home dan semua game |
| `games/<nama-game>/` | Salinan setiap game (dibuat otomatis, jangan diedit di sini) |
| `supabase/schema.sql` | Tabel, keamanan (RLS), penghitung bintang, fungsi beli item |
| `supabase/shop_items.sql` | Daftar item shop (dibuat dari `js/avatar.js`) |
| `tools/sync-games.js` | Menyalin game dari folder aslinya ke `games/` dan memasang cloud save |

## Setelah mengubah sebuah game

Game tetap dikembangkan di foldernya masing-masing (misalnya `..\Recipe Rush`). Setelah selesai, jalankan:

```powershell
node tools/sync-games.js
```

Skrip ini menyalin ulang ke-10 game ke `games/` dan menyisipkan tiga baris script cloud save di `<head>`.
Kode game aslinya tidak diubah, dan game tetap bisa dimainkan sendiri tanpa login.

## Cara kerja simpan progres

- Setiap game tetap menyimpan di `localStorage` seperti biasa. `cloud.js` ikut mengawasi kunci save game itu
  dan mengirim perubahannya ke Supabase (sekitar 1,5 detik setelah game menyimpan, saat tab ditutup, dan setiap 30 detik bila tertunda).
- Saat game dibuka, save di cloud yang lebih baru diambil dan halaman dimuat ulang sekali.
- Bila siswa bermain **offline** di dua tempat, save dengan bintang lebih banyak yang dipakai.
- Di dalam game ada tombol kecil **🏠 / ☁️** di pojok kiri bawah: kembali ke Home dan status penyimpanan.
- **Logout** menghapus semua save game dari browser itu (penting di komputer lab), setelah mencoba mengirim yang belum tersimpan.

## Stars ⭐

- Setiap level memberi 0–3 bintang. Yang dihitung adalah **hasil terbaik** per game (`best_stars`), dihitung
  **di server** dari isi save, maksimal `jumlah level × 3` per game (total 255).
- Mereset / mengulang game **tidak** mengurangi stars.
- Saldo = total `best_stars` − total harga item yang dibeli. Pembelian dicek di server (fungsi `buy_item`).
- Catatan jujur: save dibuat di browser siswa, jadi siswa yang paham teknik masih bisa mengubah save-nya
  sendiri. Server membatasi bintang maksimal per game, tetapi tidak bisa membuktikan bahwa level benar-benar dimainkan.

## Setup Supabase (sudah dilakukan untuk project "LearningGame")

Untuk project baru:

1. Supabase → **SQL Editor** → jalankan isi `supabase/schema.sql`, lalu `supabase/shop_items.sql`, lalu `supabase/admin.sql`.
2. **Authentication → Sign In / Providers** → matikan **Confirm email** → Save.
   (Siswa login dengan username; email dibuat otomatis `username@players.englisharcade.app` dan tidak pernah dikirimi email.)
3. Isi `shared/config.js` dengan Project URL dan **publishable key** (jangan pernah memasukkan `service_role` / secret key).

Setiap menambah atau mengubah harga item di `js/avatar.js`: jalankan `node tools/gen-shop-sql.js`,
lalu jalankan `supabase/shop_items.sql` lagi di SQL Editor.

## Admin (guru)

Login dengan akun **admin** → muncul tab **🛡️ Admin** (siswa tidak melihatnya dan server menolak mereka). Isinya:

- ringkasan: jumlah siswa, yang main 7 hari terakhir, rata-rata bintang, item yang dibeli;
- tabel semua siswa: bintang total, saldo, item, terakhir main, dan bintang terbaik di tiap game (cari & urutkan);
- klik siswa → bintang per level tiap game, item yang dibeli, **Reset password**, **Hapus akun**;
- **⬇️ Unduh CSV** (pemisah `;`, langsung bisa dibuka di Excel) untuk rekap nilai.

Siapa yang admin diatur di tabel `public.admins` (tidak bisa diisi dari website). Menambah admin lain:
daftarkan akunnya di website, lalu jalankan di SQL Editor (ganti `guru2`):

```sql
insert into public.admins (user_id) select id from public.profiles where username = 'guru2';
```

Mencabut admin: `delete from public.admins where user_id = (select id from public.profiles where username = 'guru2');`

## Tips guru (SQL Editor)

Semua ini juga bisa lewat tab Admin; SQL di bawah hanya cadangan.

Lihat progres semua siswa:

```sql
select p.username, p.display_name,
       coalesce(sum(s.best_stars), 0) as stars_earned,
       count(s.game) as games_played,
       max(s.updated_at) as last_played
from public.profiles p
left join public.game_saves s on s.user_id = p.id
group by p.id
order by stars_earned desc;
```

Siswa lupa password (tidak ada email untuk reset) — ganti `budi01` dan password barunya:

```sql
update auth.users
set encrypted_password = extensions.crypt('passwordbaru123', extensions.gen_salt('bf'))
where email = 'budi01@players.englisharcade.app';
```

Menghapus akun siswa: **Authentication → Users** → pilih → Delete user (save dan pembeliannya ikut terhapus).

## Deploy (Vercel)

Unggah folder ini ke GitHub, lalu di Vercel: **Add New → Project → import repo** → Framework *Other*,
tanpa build command, output = root. Seluruh website (Home + 10 game) ada di satu alamat, sehingga satu login berlaku untuk semua game.
