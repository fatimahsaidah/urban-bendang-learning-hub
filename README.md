# Urban Bendang Learning Hub

Hub pembelajaran Sains Tahun 4 untuk Cikgu Timex. Pakej Next.js ini disediakan untuk GitHub dan Vercel, dengan Neon sebagai database.

## Apa yang disertakan

- Login murid berasaskan nama dan login cikgu sedia ada.
- Paparan hub hijau, kuning dan krim.
- Enam permainan asal, nota, misi tanaman dan refleksi.
- Tiga lembaran kerja dengan semakan kendiri, simpan draf dan cetak/Simpan PDF.
- Menu **Bahan Cikgu** untuk nota, kuiz dan aktiviti yang cikgu urus.
- Tab **Kemajuan Bendang** dalam dashboard cikgu untuk melihat permainan, jawapan lembaran kerja, catatan dan refleksi setiap murid.

## 1. Sediakan database

Buka Neon SQL Editor pada database yang mahu digunakan. Jalankan fail `database/setup.sql`.

Skrip ini menambah jadual yang belum ada dan mengekalkan rekod sedia ada. Ia tidak mencipta akaun cikgu atau mengubah password sedia ada. Jika menggunakan database lama Inovasi-Timex, akaun cikgu lama boleh digunakan. Database baharu memerlukan akaun cikgu disediakan berasingan.

## 2. Tetapkan Environment Variables di Vercel

- `DATABASE_URL`: salin connection string penuh daripada Neon → Connect. Tampalkan URL sahaja dalam ruangan Value.
- `AUTH_SECRET`: nilai rawak sekurang-kurangnya 32 aksara. Untuk database dan sesi lama, gunakan nilai AUTH_SECRET yang sama seperti projek lama. Untuk projek baharu, jana dalam terminal dengan `openssl rand -hex 32`.

Simpan rahsia hanya dalam Environment Variables. Jangan upload `.env.local` ke GitHub.

## 3. Import GitHub ke Vercel

Import repository, pilih **Next.js**, Root Directory `./`, kemudian Create Project/Deploy. Vercel menggunakan `npm run build`.

Upload kandungan folder projek pada root repository: `package.json`, `package-lock.json`, `src`, `public`, `database` dan fail konfigurasi lain. Jangan upload ZIP atau folder `node_modules` sebagai kod projek.

## 4. Uji selepas deploy

1. Login murid, buka hub dan main satu permainan.
2. Isi satu lembaran kerja, simpan dan refresh. Semak jawapan masih ada.
3. Tulis refleksi dan semak semula selepas refresh.
4. Klik Tukar murid dan masuk dengan nama lain. Rekod mestilah berasingan.
5. Login cikgu dan buka tab Kemajuan Bendang.
6. Semak menu Bahan Cikgu serta nota/kuiz yang diterbitkan.

Nama sahaja bukan pengesahan identiti sebenar. Murid dengan nama sama menggunakan rekod yang sama. Sesi murid tamat selepas 8 jam.

## Had dan pemindahan rekod

Rekod pada ChatGPT Site lama menggunakan identiti browser/ChatGPT. Rekod itu tidak dipindahkan secara automatik ke rekod murid bernama dalam versi Vercel. Rekod pelajar dalam database Inovasi-Timex dikekalkan apabila database sama digunakan.

Cikgu boleh mengedit nota, kuiz dan arahan aktiviti melalui dashboard. Soalan permainan serta tiga lembaran bawaan diedit dalam kod.

Kemajuan permainan disimpan sebagai status/skor terakhir. Ia bukan sejarah setiap percubaan atau penilaian lengkap penguasaan. Jawapan penerangan lembaran kerja ditunjukkan kepada cikgu, tanpa markah automatik.

## Jalankan di komputer

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Isi nilai sebenar dalam `.env.local` sebelum menguji login. Versi Vercel ialah penerbitan berasingan daripada ChatGPT Site.

Lihat `ACKNOWLEDGEMENTS.md` untuk sumber dan kredit.
