# English Arcade · Home untuk semua game

Website "rumah" bagi 10 game bahasa Inggris (Night Warden, Night Detective, Breaking News, Career Quest,
Debate Arena, Recipe Rush, Throwback, Squad Chat, If Deck, Pigeon Post). Siswa **login sekali**, lalu:

- progres setiap game **tersimpan di cloud (Supabase)** dan bisa dilanjutkan di perangkat lain;
- bintang ⭐ dari semua game terkumpul menjadi **mata uang stars**;
- di **Wardrobe** siswa mengubah karakter, dan di **Shop** membeli item dengan stars.

HTML, CSS, dan JavaScript murni. Tidak perlu build.

## Yang dilihat siswa di Home

- **Kartu besar "Lanjutkan / Mulai dari sini"**: satu game yang paling masuk akal dimainkan sekarang, dengan satu tombol.
- **Misi hari ini** (raih 3 bintang baru) dan **hari beruntun** (titik 7 hari terakhir).
- **Target Shop**: item yang sedang diincar (bisa dipasang dari Shop dengan "Jadikan target") dan sisa bintangnya.
- **Kartu game** bergambar, satu kotak per level (kotak emas = 3 bintang), dikelompokkan SMP / SMA.
- **Panduan singkat** untuk akun baru (pilih jenjang → cara dapat bintang → game pertama). Bisa dibuka lagi dari Profile.
- Saat kembali dari game dengan bintang baru, muncul perayaan "+N bintang!".

Misi, hari beruntun, jenjang, dan target disimpan **di perangkat itu saja** (kunci `arcade-hub-user:<id>`);
tidak dikirim ke server, jadi tidak perlu mengubah database.

## Menjalankan di komputer

Klik dua kali **`Mainkan.bat`** → browser terbuka di **http://localhost:8700**.

## Struktur

| Folder / file | Isi |
|---|---|
| `index.html`, `style.css`, `js/hub.js` | Website Home (login, beranda, wardrobe, shop, profil) |
| `js/avatar.js` | Katalog item karakter + gambar avatar (SVG) |
| `js/art.js` | Gambar asli untuk Home: ilustrasi 10 game, lambang game, dan ikon menu (SVG) |
| `js/progress.js` | Logika misi harian, hari beruntun, rekomendasi game, dan target Shop |
| `sw.js`, `manifest.webmanifest`, `icons/` | Bisa dipasang di HP dan tetap terbuka saat internet putus |
| `shared/config.js` | Alamat Supabase + publishable key |
| `shared/games.js` | Daftar 10 game (judul, kunci save, jumlah level) |
| `shared/cloud.js` | Login, dompet stars, shop, dan **sinkronisasi save** — dipakai Home dan semua game |
| `games/<nama-game>/` | Salinan setiap game (dibuat otomatis, jangan diedit di sini) |
| `supabase/schema.sql` | Tabel, keamanan (RLS), penghitung bintang, fungsi beli item |
| `supabase/shop_items.sql` | Daftar item shop (dibuat dari `js/avatar.js`) |
| `tools/sync-games.js` | Menyalin game dari folder aslinya ke `games/` dan memasang cloud save |
| `tools/check-hub.js` | Pemeriksaan otomatis (katalog avatar, gambar, misi/beruntun, file offline) |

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
- Di dalam game ada tombol kecil di pojok kiri bawah: kembali ke Home (ikon rumah) dan status penyimpanan (ikon awan).
- **Logout** menghapus semua save game dari browser itu (penting di komputer lab), setelah mencoba mengirim yang belum tersimpan.
  Logout saat offline juga benar-benar mengeluarkan akun dari komputer itu.
- Kalau game menyimpan lagi saat unggahan sebelumnya masih berjalan, data terbaru dikirim lagi (tidak dianggap sudah tersimpan).

## Pasang di HP dan mode offline

- Di Chrome Android: buka Home → **Profile → Pasang di HP** (atau menu ⋮ → *Tambahkan ke layar utama*).
- `sw.js` selalu mengambil file **terbaru dari internet lebih dulu**; simpanan di perangkat hanya dipakai saat internet putus.
  Jadi setelah deploy, siswa yang online langsung mendapat versi baru.
- Tanpa internet: Home terbuka (bila masih login), dan game yang **pernah dibuka** di perangkat itu bisa dimainkan.
  Progres dikirim saat online lagi. Suara rekaman (mp3) tidak disimpan; game memakai suara bawaan browser.
- Service worker hanya aktif di `https://` atau `localhost`.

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

Login dengan akun **admin** → muncul tab **Admin** (Panel Guru; siswa tidak melihatnya dan server menolak mereka). Isinya:

- ringkasan: jumlah siswa, yang main 7 hari terakhir, **yang belum pernah main**, rata-rata bintang, item yang dibeli;
- daftar semua siswa (tabel di laptop, kartu di HP): bintang total, saldo, terakhir main, dan bintang terbaik di tiap game;
  cari, urutkan, dan saring **Aktif 7 hari / Tidak aktif > 7 hari / Belum pernah main**;
- klik siswa → bintang per level tiap game (yang dimainkan di atas), item yang dibeli, **Reset password**, **Hapus akun**;
- **Unduh CSV** (pemisah `;`, langsung bisa dibuka di Excel) untuk rekap nilai.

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
