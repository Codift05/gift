# Manado Night Ride: Mencari Jejak Si Panda

Web game kado berbentuk RPG pixel art yang nyaman dimainkan di HP. Dibuat dengan React, Vite, TypeScript, Tailwind dan Canvas 2D.

```bash
npm install
npm run dev        # buka URL yang muncul (bisa dari HP di Wi-Fi yang sama)
npm run build      # hasil statis di dist/, siap di-upload ke hosting mana pun
```

Lompat langsung ke chapter tertentu saat mengedit: `?chapter=ch1`, `?chapter=ride`, `?chapter=ch3`, `?chapter=cake`, atau `?chapter=keepsake`.

## Alur

| Chapter | Isi |
|---|---|
| Landing | Latar beach walk dengan air berkilau dan lampu gantung yang berkedip |
| 1 · Titik Kumpul | Kumpulkan gantungan kunci panda, susu kotak, dan camilan keju. Setelah itu dia muncul di dekat motor |
| 2 · Night Ride | Side-scroller: geser naik/turun, ambil ♥ dan susu, hindari lubang. Langit berubah dari senja ke malam |
| 3 · Kado Tersembunyi | Malam hari. Cari pinguin di bangku plaza, lalu kunci emas di dekat motor, lalu buka kotak kado |
| 4 · Tiup Lilin | Ketuk kue untuk meniup lilin, muncul confetti, lalu Keepsake Box (Surat, Album, Musik, Doa & Harapan) |

Kontrol: joystick dan tombol **A** di layar sentuh, atau **WASD / panah** dan **Space / Enter** di keyboard. Ketuk kotak dialog untuk mempercepat atau melanjutkan teks.

## Mengganti konten

Semua teks ada di **`src/data/config.ts`**: dialog, quest, surat, caption foto, playlist, dan kartu harapan. Ubah langsung di sana.

- **Foto**: taruh di `public/photos/` (misalnya `1.jpg`), lalu sesuaikan `keepsake.photos` di config. Rasio terbaik 4:5. Foto yang belum ada diganti placeholder.
- **Lagu**: taruh `.mp3` di `public/music/`, lalu sesuaikan `keepsake.playlist`. Selama file belum ada, yang diputar adalah lagu lo-fi bawaan.
- **Musik latar dan SFX** disintesis dengan Web Audio (`src/audio/audio.ts`), jadi tidak perlu file audio.
- **Posisi item dan area jalan** ada di `src/data/map.ts`, dalam piksel gambar background (1512 × 2688).

## Aset

Gambar asli (berlatar putih) disimpan di `assets-source/`. Script berikut mengubahnya menjadi PNG transparan siap pakai di `public/assets/`:

```bash
npm run assets     # = python3 scripts/process_assets.py (butuh Pillow, numpy, scipy)
```

Script ini:
- menghapus latar putih dengan flood-fill dari tepi gambar, sehingga bagian putih di dalam sprite (perut pinguin, kotak susu) tetap utuh;
- mendeteksi setiap frame secara otomatis, lalu menyusun ulang sheet dengan ukuran frame yang seragam dan posisi kaki rata bawah-tengah;
- mencetak ukuran frame. Jika angkanya berubah, salin ke `src/data/assets.ts`.

| File | Isi | Frame hasil |
|---|---|---|
| `player-boy.png` | 4×4, baris: depan, belakang, kiri, kanan | 70 × 141 |
| `player-girl.png` | 4×4, urutan baris sama | 74 × 138 |
| `scooter-cuddle.png` | 3 frame horizontal | 231 × 290 |
| `items-sheet.png` | 7 ikon dalam satu baris: pinguin, gantungan panda, susu, keju, kunci, kado, kue | 128 × 128 |
| `bg-malalayang-beach-walk.jpg` | Peta Chapter 1 dan 3 | 1512 × 2688 |
| `bg-malalayang-sunset.jpg` | Parallax langit dan laut untuk ride | 1512 × 806 |

**Mengganti sprite:** taruh gambar baru di `assets-source/` dengan nama yang sama, lalu jalankan `npm run assets`. Tata letaknya cukup "grid kira-kira" di atas latar putih; jaraknya tidak harus presisi. Kalau ingin memakai PNG berlatar putih langsung tanpa script, set `whiteBg: true` pada sheet itu di `assets.ts`. Latarnya akan dibersihkan saat game dimuat (`removeWhiteBackground` di `src/game/loader.ts`).

**Background sunset terpisah:** jika kamu punya `bg-malalayang-sunset.jpg` sendiri, taruh di `assets-source/` lalu jalankan `npm run assets`. Tanpa file itu, script memakai potongan langit dan laut dari gambar beach walk.

Jika ada file aset yang hilang, game tetap berjalan dengan placeholder Canvas.

## Struktur

```
src/
  data/config.ts      teks & konten personal
  data/assets.ts      path + ukuran frame sprite
  data/map.ts         area jalan, posisi item, titik lampu
  audio/audio.ts      BGM lo-fi + SFX (Web Audio)
  game/               scene Canvas: landing, walk (ch1/ch3), ride, cake + lighting
  components/         HUD, joystick, dialog, Keepsake Box
  App.tsx             state machine antar-chapter + transisi fade
scripts/process_assets.py
```
