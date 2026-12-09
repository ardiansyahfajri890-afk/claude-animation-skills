# Logo seri dan cap video

Tanda pengenal seri kartun Pak Jokowi. Dipilih user pada 9 Desember 2026 dari tiga rancangan (wajah, kotak-kotak, peci):
**pilihan C "Peci"**, yaitu tokoh Pak Jokowi versi kartun seri ini (wajah stensil, peci hitam, kemeja putih) di atas
lingkar tahun kayu berwarna toska, berbingkai kayu. Logo ini dipakai di dua tempat: foto profil akun, dan cap kecil
di pojok kiri atas setiap video mulai Part 5. Logo tidak memuat nama akun atau lambang resmi apa pun.

## Berkas

| Berkas | Isi |
|---|---|
| `logo-profil.png` | 1080x1080 persegi, untuk foto profil (aplikasi memotongnya jadi lingkaran). |
| `logo-bulat.png` | 1024x1024 bulat dengan sudut transparan, untuk ditempel sendiri di editor video. |
| `cap-video.png` | Cap untuk video 1080x1920: logo bulat berdiameter 144 px dengan bayangan lembut, di kanvas transparan 172x172 (pad 14 px). |
| `mark.html`, `mark.mjs`, `pilihan.json`, `mkcap.py`, `buat.sh` | Pembuat ketiga berkas di atas (lihat "Membuat ulang"). |
| `cekpojok.py` | Lembar cek: bagian atas tiap frame dengan cap terpasang, dan kotak area yang harus kosong. |

## Memasang cap di video

Lingkaran cap berada di x 48-192, y 216-360 pada frame 1080x1920. Kanvasnya punya pad 14 px, jadi cap ditempel di
`overlay=34:202` (keduanya genap, supaya pas dengan kisi warna yuv420).

`final.sh` di `shorts/jokowi-part4/` sudah mendukungnya:

```bash
CAP=../../tanda/cap-video.png bash final.sh      # ketiga versi (tanpa subtitle, subtitle, ringan) mendapat cap
bash final.sh                                    # tanpa CAP: tanpa cap, sama persis seperti sebelum fitur ini ada
```

Jalur `CAP` relatif terhadap folder proyek, atau jalur lengkap. Posisi lain: `CAPX=... CAPY=...`.

Kalau proyeknya memakai salinan `final.sh` yang lama, tambahkan cap sebagai input ketiga pada dua perintah encode dari frame:

```bash
# versi tanpa subtitle (pengganti -map 0:v:0)
... -i frames/f%04d.jpg -i mix_raw.wav -i ../../tanda/cap-video.png -filter_complex "[0:v][2:v]overlay=34:202[v]" -map "[v]" -map 1:a:0 ...
# versi subtitle (pengganti -map 0:v:0 -vf ass=work/sub_caps.ass)
... -i frames/f%04d.jpg -i mix.wav -i ../../tanda/cap-video.png -filter_complex "[0:v]ass=work/sub_caps.ass[s];[s][2:v]overlay=34:202[v]" -map "[v]" -map 1:a:0 ...
```

Versi ringan dibuat dari versi tanpa subtitle, jadi capnya ikut. Untuk video jadi yang frame-nya sudah tidak ada:
`bash ../../shorts-src/capmp4.sh <masuk.mp4> <keluar.mp4> [crf]` (video di-encode sekali lagi, audio disalin utuh).

Pakai `overlay` biasa seperti di atas. Dengan `overlay=...:format=auto` seluruh gambar ikut berubah sedikit, bukan hanya area cap.

## Sisakan pojoknya

Adegan harus membiarkan area **x < 220, y 190-390** kosong dari kartu teks, kalender, papan nama, balon kata, bendera
dan wajah. Latar biasa (langit, tembok, tirai, gedung jauh) tidak masalah. Cek sebelum encode:

```bash
python3 ../../tanda/cekpojok.py stills/v1 work/pojok.jpg 3      # pratinjau tiap 10 frame -> tampil tiap 30 frame
python3 ../../tanda/cekpojok.py frames work/pojok.jpg 30        # render penuh
```

Part 1-4 dibuat sebelum ada cap dan dikirim tanpa cap. User memutuskan (9 Desember 2026) cap hanya untuk part
berikutnya, jadi Part 1-4 tidak diekspor ulang. Sebagai catatan: kalau Part 4 dicap di posisi ini, cap menimpa (nomor frame
kira-kira, dari lembar tiap 30 frame): sudut panel peta (360-450), kalender (480 dan 1650-1710), bendera (660 dan
1260-1320), sudut panel grafik (1380-1620), kartu Jakarta Sehat (2070-2130) dan palang hijau Puskesmas (2160-2190).

## Kenapa di situ

- Sisi kanan frame tertutup deretan tombol aplikasi, bagian bawah tertutup keterangan dan nama akun, dan 74-80 % tinggi frame adalah pita subtitle.
- Bagian paling atas tertutup tombol dan tab aplikasi. Panduan "safe zone" tidak sepakat soal angkanya: ringkasan
  pencarian web 9 Desember 2026 menyebut batas atas 108 px (TikTok), 120 px (YouTube Shorts) dan 210 px (Instagram
  Reels) dari satu panduan, dan 250-290 px dari panduan lain. Halaman aslinya tidak bisa dibuka dari sesi ini, jadi
  anggap angka itu perkiraan. Cap mulai di y 216: lolos menurut panduan pertama, belum tentu menurut yang kedua.
- Setelah unggahan pertama yang memakai cap, lihat hasilnya di aplikasi. Kalau cap tertutup tombol, turunkan dengan
  `CAPY`, dan geser area kosong di atas sejauh yang sama.

## Diuji 9 Desember 2026

- `bash buat.sh` dari salinan bersih `sumber/` menghasilkan tiga PNG yang identik piksel demi piksel dengan yang ada di folder ini. `logo-profil.png` identik dengan berkas yang dikirim ke user.
- `final.sh` tanpa `CAP`: stream video dan audio ketiga versi sama persis (MD5) dengan `final.sh` lama, diuji pada 60 frame Part 4.
- `final.sh` dengan `CAP`: audio tidak berubah. Di luar cap, selisih terhadap frame asli sama dengan encode tanpa cap. Di dalam cap tidak ada pergeseran warna (selisih rata-rata per kanal di bawah 1 dari 255 terhadap tempelan acuan).
- `capmp4.sh`: diuji pada potongan 3 detik versi ringan Part 4; audio tersalin utuh (MD5 sama).
- Part 5 (2754 frame) di-encode penuh dengan cap pada 9 Desember 2026 dan dikirim ke user; lembar `cekpojok.py` diperiksa sebelum encode. Satu tabrakan dibiarkan: di adegan TPS jarak dekat cap menimpa sudut papan "TPS 01" (tulisannya tidak tertutup).
- Belum diuji: tampilan cap di aplikasi TikTok, Instagram dan YouTube.

## Membuat ulang

```bash
bash buat.sh                 # memakai tokoh di ../shorts/jokowi-part4/web/toon.js
bash buat.sh <folder web>    # atau toon.js proyek lain
```

`buat.sh` membuat symlink Playwright, menggambar logo 2160 px lewat `mark.mjs` (dua pekerjaan di `pilihan.json`:
persegi dan bulat), lalu `mkcap.py` mengecilkannya menjadi tiga berkas di atas. Opsi `drawMark` ada di `mark.html`:
`who` (kostum di tabel `PEOPLE`), `opts` (opsi `personFront`), `k` (skala), `hx` / `hy` (pusat kepala), `bg`, `rings`,
`rim` (`kotak` = bingkai kemeja kotak-kotak, `none` = tanpa bingkai), `rimW`, `sparks`, `cut` (bulat transparan).

Dua rancangan yang tidak dipilih:

- Wajah: `{"who": "gubKerja", "opts": {"expr": "smile"}, "k": 5.6, "hy": 1020}`
- Kotak-kotak: `{"who": "cagub", "opts": {"expr": "grin"}, "k": 5.0, "hy": 1010, "rim": "kotak", "rimW": 170, "bg": ["#fff8e8", "#f6e3bd", "#e6c992"], "ringCol": "150,96,40", "ringA": 0.1, "shadowCol": "rgba(90,50,20,0.35)"}`
