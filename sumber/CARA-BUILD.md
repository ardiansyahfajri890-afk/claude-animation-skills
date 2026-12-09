# Cara build seri kartun Pak Jokowi (bahan Part 4 dan Part 5)

Folder ini berisi bahan sumber Part 4 "Dari Solo ke Jakarta" (87,8 detik, 2634 frame, 1080x1920, 30 fps).
Untuk part baru: salin `shorts/jokowi-part4` menjadi proyek baru, lalu ganti adegan, suara dan musiknya.
Tokoh, wajah stensil Pak Jokowi, semua latar Part 1-4, gaya subtitle dan musik gamelan sudah ada di sini.

Bahan Part 5 "Jalan Menuju Istana" ada di `shorts/jokowi-part5`. Untuk part baru, salin Part 5 (bukan Part 4): isinya
semua tokoh dan set Part 1-4 ditambah yang baru, dan potongan shot-nya mengikuti rekaman. Lihat bagian "Part 5" di bawah.

Diuji 9 Desember 2026 dari salinan bersih folder ini: `toon.js`, `story.js`, `phrases.json`, `sub_caps.ass` dan
`mix_raw.wav` terbangun sama persis dengan yang dipakai untuk video Part 4, dan frame uji identik piksel demi piksel
dengan frame video yang dikirim.

## Isi folder

| Path | Isi |
|---|---|
| `shorts/jokowi-part4/web/` | Halaman render. `main.js` = mesin three.js + semua set 3D. `indo.js` = tokoh, wajah stensil, kartu efek. `roman.js`, `toonbase.js` = pustaka gambar tokoh. `toon.js` = gabungan ketiganya (hasil `build.sh`). `story.js` = hasil `asm4.py`. `motion.js`, `paint.js` (tekstur), `lib/three.module.js` (three.js r160), `casttest.html` (lembar tokoh). |
| `shorts/jokowi-part4/head4.js`, `mid.js`, `cards3.js`, `cards4.js`, `body4.js`, `tail4.js` | Sumber `story.js`, digabung berurutan oleh `asm4.py`: daftar shot, helper + lampu + kartu teks, kartu 2D (peta, koran, grafik, kartu), adegan per shot, lalu kamera/dunia/aktor. |
| `shorts/jokowi-part4/audio.py` | Musik gamelan sintetis, efek suara, dan mixing di bawah `voice.mp3`. |
| `shorts/jokowi-part4/mksub.py` | Subtitle huruf besar `work/sub_caps.ass` dari `work/phrases.json`. |
| `shorts/jokowi-part4/final.sh` | Encode tiga versi + QA. |
| `shorts/jokowi-part4/` lainnya | `render.mjs` (render frame), `check4.mjs` (cek logika semua frame tanpa menggambar), `proj.mjs` + `projrun.mjs` (posisi titik dunia di layar), `sheet.py`, `timing.py`, `build.sh`, `script.txt` (naskah lengkap), `script_rec.txt` (yang benar-benar direkam, tanpa paragraf pembuka). |
| `shorts/jokowi-part4/work/` | `phrases.json` + `words.json` (timing narasi), `asr_small.json` (transkrip Whisper), `sub_caps.ass`, `stats.py` (statistik keseimbangan efek). |
| `shorts-src/` | Alat bersama: `fullrender.sh`, `loudnorm2.sh`, `gainfix.sh`, `capmp4.sh`, `el2timing.py`, `asr.py`, `trace.py`, `castpick.mjs`, `sheetsb.py`, `headsheet.py`, `audiocheck.py`. |
| `wajah/` | `referensi-dari-user.jpg` (gambar stensil kiriman user), `trace.json` (hasil `trace.py`), `stencil.js` (potongan kode wajah; sudah ada di `indo.js`), `wajah-baru-pak-jokowi.jpg` (contoh ekspresi). |
| `tanda/` | Logo seri pilihan user ("Peci") dan cap video untuk pojok kiri atas: `logo-profil.png`, `logo-bulat.png`, `cap-video.png`, pembuatnya, dan `cekpojok.py`. Mulai Part 5 setiap video memakai cap ini. Lihat `tanda/README.md`. |
| `LICENSE-claude-animated-shorts.txt` | Lisensi MIT untuk `toonbase.js`. |

Pertahankan susunan `shorts/<proyek>/` bersebelahan dengan `shorts-src/`: `final.sh` memanggil `../../shorts-src/loudnorm2.sh`.

## Yang harus ada di mesin

- Node 22 dengan Playwright dan Chromium (sudah terpasang di sesi cloud). Skrip `.mjs` memakai `import 'playwright'`, jadi perlu symlink di langkah 1.
- ffmpeg 7 dengan libx264 dan filter `ass`: `export PATH="/nix/var/nix/profiles/default/bin:$PATH"`. Skrip `.sh` menyetel PATH ini sendiri; `loudnorm2.sh` memanggil `/usr/local/bin/python3`.
- Python 3 dengan numpy dan Pillow.
- Font Inter untuk subtitle (paket `fonts-inter`, sudah ada di image cloud). Cek: `fc-list | grep "Inter:style=Bold"`. Tanpa Inter, libass diam-diam memakai font lain.
- Rekaman narasi sebagai `voice.mp3` di folder proyek. Narasi Part 4 tidak disertakan.
- Opsional: faster-whisper untuk `asr.py`.

## Langkah build (perintah yang dipakai untuk Part 4)

```bash
cd sumber/shorts/jokowi-part4          # atau salinannya untuk part baru
export PATH="/nix/var/nix/profiles/default/bin:$PATH"

# 1. Sekali saja: Playwright untuk render.mjs dan castpick.mjs
mkdir -p node_modules ../../shorts-src/node_modules
ln -sfn /opt/node22/lib/node_modules/playwright node_modules/playwright
ln -sfn /opt/node22/lib/node_modules/playwright ../../shorts-src/node_modules/playwright

# 2. Timing narasi -> work/phrases.json + work/words.json (menimpa yang lama)
python3 timing.py voice.mp3 script_rec.txt --out work
#    atau, kalau ada JSON timing per kata dari ElevenLabs:
#    python3 -I ../../shorts-src/el2timing.py <elevenlabs.json> voice.mp3 "$PWD"

# 3. Gabung modul, lalu cek logika semua frame
bash build.sh            # web/toon.js  = toonbase.js + roman.js + indo.js
python3 asm4.py          # web/story.js = head4 + mid + cards3 + cards4 + body4 + tail4
node check4.mjs          # harus tanpa baris "frame ..." dan tanpa "GAP"

# 4. Pratinjau tiap 10 frame
node render.mjs stills/v1 0-2633 10
python3 ../../shorts-src/sheetsb.py stills/v1 work/pv 7 4      # lembar bernomor frame, pita subtitle bergaris

# 5. Render penuh, 4 proses paralel; frame yang sudah ada dilewati, jadi aman diulang
bash ../../shorts-src/fullrender.sh "$PWD" 2634 4               # -> frames/f0000.jpg ... f2633.jpg

# 6. Musik + efek + mixing -> mix_raw.wav
MASTER_DB=1.4 python3 audio.py
python3 work/stats.py; python3 ../../shorts-src/audiocheck.py   # keseimbangan suara, efek, musik

# 7. Subtitle -> work/sub_caps.ass
python3 mksub.py

# 8. Encode tiga versi + QA (untuk judul baru, ubah baris V= di final.sh)
bash final.sh                                      # Part 4 dikirim begini, tanpa cap logo
# Mulai Part 5, dengan cap logo di pojok kiri atas (lihat tanda/README.md):
#    python3 ../../tanda/cekpojok.py frames work/pojok.jpg 30     # pojoknya harus kosong
#    CAP=../../tanda/cap-video.png bash final.sh

# 9. Wajib, paling akhir: gain akhir + encode ulang audio dengan setelan aman
bash ../../shorts-src/gainfix.sh "$PWD" 0.7 out/Dari-Solo-ke-Jakarta.mp4 out/Dari-Solo-ke-Jakarta-subtitle.mp4 out/Dari-Solo-ke-Jakarta-ringan.mp4
```

Render penuh Part 4 (2634 frame) selesai dalam sekitar 8 menit di mesin 4 inti. Pratinjau satu frame: `node render.mjs stills/x 1500`.
Tampilan debug: `HASH=#nd` (normal/kedalaman) dan `HASH=#e` (garis tinta saja) di depan perintah `node render.mjs`.

## Setelan hasil akhir

| Versi | Video | Audio |
|---|---|---|
| `<Judul>.mp4` (tanpa subtitle) | libx264, preset medium, CRF 17, yuv420p, 30 fps, `+faststart` | AAC 256 kbps, `-aac_coder fast`, 48 kHz stereo |
| `<Judul>-subtitle.mp4` | sama, CRF 21, `-vf ass=work/sub_caps.ass` | sama |
| `<Judul>-ringan.mp4` | encode ulang dari versi tanpa subtitle, CRF 26 | sama |

Kenyaringan akhir -14,0 LUFS, true peak sekitar -3,6 dBFS. Alurnya: `audio.py` (master +1,4 dB) -> `loudnorm2.sh`
(dua pass, target -14 LUFS / TP -1,5 / LRA 7) -> `gainfix.sh`. loudnorm jatuh ke mode dinamis dan mendarat sekitar
0,7 LU di bawah target, itu sebabnya gain akhir Part 4 +0,7 dB. Untuk part baru, ukur dulu:
`ffmpeg -hide_banner -nostats -i mix.wav -af ebur128=peak=true -f null -`, lalu gain = -14 dikurangi hasil ukur.

Subtitle: Inter tebal 92, putih, garis tepi 10 warna `#241726`, huruf besar, rata tengah bawah dengan MarginV 400
(teks berada di 75-80 % tinggi frame), muncul membesar dari 88 % ke 100 % dalam 90 ms. Satu potongan paling banyak
17 karakter; kata terakhir yang tersisa sendirian digabung hanya kalau hasilnya paling banyak 20 karakter
(20 karakter = 972 px dari lebar 1080).

Cap logo (mulai Part 5): `tanda/cap-video.png`, lingkaran 144 px di x 48-192, y 216-360, ditempel saat encode dengan
`overlay=34:202`. Ketiga versi mendapat cap; audio tidak tersentuh.

## Membuat part baru

1. Salin `shorts/jokowi-part4` ke `shorts/jokowi-part5`, taruh `voice.mp3`, jalankan langkah 1-2.
2. `head4.js`: ganti `TOTAL` (= `frames30` di `work/phrases.json`) dan daftar `SHOTS`. Satu shot per frasa, bersambung dari 0 sampai TOTAL-1, dipotong di batas frasa. `light` memilih preset di `LIGHTS` (`mid.js`): stage, shop, pagi, siang, sore, mendung, hutan, senja, malam, fajar.
3. `body4.js`: satu entri `DEF` per shot. `sets` = set 3D yang tampil, `show` = objek yang biasanya disembunyikan (daftar `HIDE`), `cam` = kunci kamera atau fungsi, `dof`, `light`, `world`, `act` = aktor, `fx` = kartu efek. Semua pola ada contohnya di file itu.
4. Tokoh: tabel `PEOPLE` di `web/indo.js`, digambar dengan `T.personFront(p, who, opts)`. Opsi: `expr`, `blink`, `look`, `facing`, `L` / `R` (pose lengan), `propL` / `propR`, `hold`, `carry`, `tilt`, `headTilt`, `bob`, `step`, `sit`, dan lain-lain (lihat komentar di atas `personFront`). Lembar tokoh: `node ../../shorts-src/castpick.mjs web list.json out.jpg 4 300` dengan `list.json` berisi `[{"who":"presiden","o":{"expr":"smile"},"label":"presiden"}]`.
5. Pak Jokowi memakai `face: "stencil"`. Kostum yang sudah ada: `tukang`, `mahasiswa`, `wisudawan`, `rimbawan`, `rimbawanHelm`, `pemuda`, `pengusaha`, `walikota`, `cagub` (kemeja kotak-kotak), `gubernur`, `gubKerja`, `presiden`. Mulut wajah stensil ikut ekspresi (senyum, tertawa, kaget); matanya menutup saat berkedip.
6. Ekspresi: neutral, stern, grin, laugh, whistle, nervous, shock, relief, dazed, pained, smile, lick, snore, stubborn, squint, sad, sigh, think, firm, sly, amazed, cry, worry.
7. Set 3D di `web/main.js` (`mkSet(nama)`): `far` (bukit + gunung di kejauhan), `podium` (panggung), `mebel` (bengkel kayu), `kali` (kampung tepi sungai), `sekolah`, `kampus` (juga dipakai sebagai balai kota), `aceh` (hutan), `rakabu` (usaha mebel), `jakarta`, `gang`, `klinik`. Objek yang didaftarkan dengan `reg(nama, obj)` digerakkan lewat `worldAt(f).obj[nama]`. Set baru: tambah blok `mkSet` baru, bangun hanya yang terlihat kamera.
8. `audio.py`: ganti `TOTAL`, bagian musik `SECT` / `KIND`, `MUSIC_END`, dan tabel cue. Tiap cue memakai nomor frame dari `story.js`, jadi bunyi jatuh di frame yang sama dengan gambarnya.
9. `final.sh`: ganti `V=out/<Judul>.mp4`. `fullrender.sh` dan `render.mjs`: pakai TOTAL yang baru.
10. Cap logo: rancang adegan supaya area x < 220, y 190-390 (pojok kiri atas) bebas dari kartu teks, kalender, papan nama, balon kata, bendera dan wajah. Cek pratinjau dengan `python3 ../../tanda/cekpojok.py stills/v1 work/pojok.jpg 3`, lalu encode dengan `CAP=../../tanda/cap-video.png bash final.sh`.

Acuan keseimbangan suara Part 4 (dari `work/stats.py`): narasi -23,5 dB RMS, musik -37,2 dB (sekitar 13,5 dB di bawah
narasi, turun otomatis saat ada suara), efek -34,4 dB setelah ditahan paling tinggi 7 dB di bawah narasi.

## Jebakan

- **Klik AAC.** Encoder AAC bawaan ffmpeg dengan setelan standar (192 kbps) pernah menyisipkan bunyi klik keras di detik 76,45 pada Part 4, padahal WAV-nya bersih. `final.sh` dan `loudnorm2.sh` masih memakai setelan standar itu untuk audio sementara, jadi selalu akhiri dengan `gainfix.sh` (256 kbps, `-aac_coder fast`). `gainfix.sh` mencetak kenyaringan dan peak tiap file: peak harus sekitar -3,6 dBFS; peak di atas 0 berarti ada klik.
- **loudnorm.** Hasilnya di bawah target (lihat di atas) dan bisa bergeser sekitar 0,1 LU antar mesin: uji ulang hari ini memberi -14,6 LUFS, saat video dikirim -14,7. Ukur, jangan mengandalkan angka +0,7.
- **Jangan mengedit `web/toon.js` dan `web/story.js` langsung.** Keduanya ditimpa `build.sh` dan `asm4.py`.
- **Kunci kartu.** Tekstur kartu digambar ulang setiap `key` berubah. Bulatkan opsi yang dianimasikan dengan `q()`; angka mentah membuat tekstur baru tiap frame dan render jadi sangat lambat.
- **Gambar diam.** Shot yang diam harus tetap bergerak pelan (`camFromKeys` sudah begitu). QA di `final.sh` mencetak `freeze_start` / `black_start` kalau ada; Part 4 tidak ada.
- **Pita subtitle.** Jangan taruh wajah atau teks penting di 74-80 % tinggi frame. `sheetsb.py` menggambar dua garis pita itu di lembar pratinjau.
- **Pojok cap.** Part 1-4 dibuat sebelum ada cap logo, jadi kartu dan kalendernya sering berada di pojok kiri atas. Kalau part lama mau dicap, cek dulu dengan `tanda/cekpojok.py`; daftar tabrakan Part 4 ada di `tanda/README.md`.
- **Volume efek.** Bus efek di `audio.py` dinormalkan ke persentil 99,9-nya, jadi mengecilkan hanya bunyi terkeras justru menaikkan semua bunyi lain. Pakai faktor tetap (0,84 di Part 4) dan cek dengan `work/stats.py`.
- **Timing.** `timing.py` menyelaraskan frasa ke jeda bicara, dan penghitung suku katanya dibuat untuk bahasa Inggris. Cek tiap frasa di keluarannya. Naskah yang diberikan harus sama dengan yang benar-benar direkam.
- **Frame.** `frames/` harus berurutan dari `f0000.jpg` tanpa lubang: `ls frames | wc -l` harus sama dengan TOTAL.
- **Error render.** Baris `ERR` atau `page error` berarti `main.js` atau `story.js` melempar error; `check4.mjs` menangkap sebagian besar lebih dulu.
- Python yang membaca file kiriman atau unduhan dijalankan dengan `-I`.

## Part 5 (`shorts/jokowi-part5`)

Bahan sumber Part 5 "Jalan Menuju Istana" (91,8 detik, 2754 frame, 1080x1920, 30 fps), dikirim ke user 9 Desember 2026
dengan cap logo. Tiga videonya ada di `video/jokowi-part5/`.

Diuji 9 Desember 2026 dari salinan bersih folder ini: `work/cues.json`, `web/toon.js`, `web/story.js`, `work/sfx.json` dan
`work/sub_caps.ass` terbangun sama persis dengan yang dipakai untuk video. Render, `audio.py` dan encode belum diulang dari
salinan bersih (narasinya tidak disertakan).

```bash
cd sumber/shorts/jokowi-part5
export PATH="/nix/var/nix/profiles/default/bin:$PATH"
# symlink Playwright seperti langkah 1 di atas, lalu:
HF_HUB_DISABLE_XET=1 python3 asr_np.py voice.mp3 work/asr5.json small id    # transkrip Whisper + waktu per kata
python3 asr2timing.py voice.mp3 script_rec.txt work/asr5.json                # -> work/words.json + work/phrases.json
python3 mkcues.py                                                             # -> work/cues.json (batas shot + frame tiap kata)
bash build.sh && python3 asm5.py && node check5.mjs work/sfx.json            # story.js + daftar bunyi untuk audio.py
bash ../../shorts-src/fullrender.sh "$PWD" 2754 4                             # sekitar 10 menit dengan 4 proses
MASTER_DB=1.4 python3 audio.py && python3 mksub.py
python3 ../../tanda/cekpojok.py frames work/pojok.jpg 30                      # pojok kiri atas harus kosong
CAP=../../tanda/cap-video.png bash final.sh
bash ../../shorts-src/gainfix.sh "$PWD" 0.7 out/Jalan-Menuju-Istana.mp4 out/Jalan-Menuju-Istana-subtitle.mp4 out/Jalan-Menuju-Istana-ringan.mp4
```

Hasil akhir Part 5: -13,9 LUFS, peak -3,8 dBFS (sesudah loudnorm -14,6 LUFS, gain akhir +0,7 dB).

Yang berbeda dari Part 4:

- **Potongan shot mengikuti rekaman.** `mkcues.py` (daftar `SHOTS` = id, lampu, kata pembuka) membaca timing narasi dan menulis
  `work/cues.json`. `asm5.py` menaruhnya di penanda `/*CUES*/null` di `head5.js`. Di `body5.js`, `R('shot')` memberi rentang
  shot dan `wf('shot', 'kata')` frame mulai sebuah kata, jadi rekaman baru menggeser semua adegan tanpa mengetik ulang nomor frame.
  `check5.mjs` mencetak kata yang dicari adegan tetapi tidak ada di rekaman.
- **Bunyi mengikuti gambar.** Adegan memanggil `snd(jenis, frame, gain)`. `node check5.mjs work/sfx.json` menulis daftarnya dan
  `audio.py` membacanya, jadi jalankan `check5.mjs` setiap kali `body5.js` berubah, sebelum `audio.py`. `audio.py` mencetak
  `UNKNOWN SOUND KINDS` kalau ada jenis bunyi yang belum dikenalnya.
- **Timing dari Whisper.** `asr.py` gagal di sesi 9 Desember 2026 (`open() got an unexpected keyword argument 'metadata_errors'`,
  dari PyAV), jadi dipakai `asr_np.py`: audio dibaca ffmpeg lalu diberikan ke faster-whisper sebagai array. `asr2timing.py`
  menyelaraskan kata Whisper ke kata naskah. Whisper memendekkan angka yang ditulis dengan digit ("2014"), jadi kelompok angka
  dan kata sesudahnya dibagi ulang menurut suku kata, dan awal/akhir frasa ditempelkan ke jeda bicara. Tetap cek tiap tanggal.
- **Sebelum rekaman datang.** `python3 fake_timing.py script_rec.txt` membuat timing sementara dari naskah (5,8 suku kata per
  detik), cukup untuk merancang adegan dan pratinjau. Sesudah rekaman datang, ulangi dari `asr_np.py`.
- **Subtitle.** `mksub.py` memotong tiap frasa per kata (paling banyak 17 karakter) dan memulai tiap potongan tepat di kata pertamanya.
- **Tokoh baru** di `web/indo.js`: `presJas` (Pak Jokowi berjas dan berpeci), `jk`, `jkJas`, `prabowo`, `hatta`, `kpps`, `kusir`,
  `politisi`, `jenderal`, `warga4`, `warga5`. Pose lengan baru: `dua` dan `duaUp` (salam dua jari). Properti baru: `bendera`.
- **Set baru** di `web/main.js`: `pitung` (Rumah Si Pitung), `tps`, `senayan` (gedung MPR/DPR), `thamrin` (Bundaran HI),
  `istana` (Istana Merdeka). Sumbernya `sets5.js`, sudah ditempel di `main.js` di bawah penanda `// =============== Part 5 sets`;
  kalau `sets5.js` diubah, salin lagi isinya ke sana.
- **Kartu baru** di `cards5.js`: `kudaC`, `crowdC`, `garudaC`, `kotak5C`, `nomorC`, `suratC`, `petaN`.
- **Alat bantu.** `casttest.mjs` + `casttest.json` (lembar tokoh), `settest_head.js` + `settest_body.js` (cerita uji untuk melihat tiap set).
- **Cap logo.** Part 5 adalah part pertama yang dicap. Beberapa kartu, kalender, peta dan bendera digeser supaya pojok kiri atas
  kosong. Satu yang dibiarkan: di adegan TPS jarak dekat (sekitar frame 1230-1284) cap menimpa sudut papan "TPS 01" dan
  umbul-umbulnya; tulisannya tidak tertutup.

Tidak disertakan untuk Part 5: `voice.mp3`, `frames/`, `stills/`, `out/`, `mix*.wav`, `node_modules`, dan berkas cadangan (`*.bak*`).

## Yang tidak disertakan

- Hasil render: `out/` (tiga video Part 4 ada di `video/jokowi-part4/`), `frames/` (806 MB), `stills/`, lembar pratinjau dan QA, `mix_raw.wav`, `mix.wav`, `mix_fix.wav`.
- `voice.mp3` (narasi Part 4) dan file asli kiriman user selain gambar wajah.
- `node_modules` (hanya symlink ke Playwright yang sudah terpasang).
- Versi lama dan skrip tambal sekali pakai: `*.bak*`, `body4.js.v1`, `audio.py.part3`, `patch_*.py`, sisa Part 3 (`head3.js`, `body3.js`, `tail3.js`, `asm.py`), `script_old.txt`, dan `finish.sh` bawaan kit (loudnorm satu pass + AAC standar).
- Folder proyek Part 1-3. Set dan tokohnya sudah ada di `main.js` dan `indo.js` Part 4; adegan dan musiknya tidak.
- Folder skill cartoon-short-kit yang asli. Mesinnya sudah ada di `web/`.
- Font Inter (sudah terpasang di image cloud).

## Kredit

- `toonbase.js` dikompilasi dari `toon.ts` milik github.com/mromidev/claude-animated-shorts (MIT, lihat `LICENSE-claude-animated-shorts.txt`).
- `web/lib/three.module.js` adalah three.js r160 (MIT, keterangan di kepala file).
- `main.js`, `paint.js`, `motion.js`, `roman.js`, `render.mjs`, `timing.py`, `sheet.py` berasal dari skill cartoon-short-kit dan sudah diubah untuk seri ini.
