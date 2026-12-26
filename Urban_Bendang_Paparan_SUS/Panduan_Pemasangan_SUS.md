# Pasang paparan Kebolehgunaan SUS

1. Ekstrak ZIP ini. Buka halaman Upload files di akar repositori Urban Bendang Learning Hub pada GitHub. Seret folder `src` yang telah diekstrak, kemudian pilih Commit changes.
2. Apabila deployment Vercel sedia, log masuk sebagai guru dan buka **Kebolehgunaan SUS**. Butang **Buka borang SUS** menggunakan https://forms.gle/49FiWNnVEJJD7iD7.
3. Untuk terus melihat keputusan tanpa konfigurasi Google Cloud, muat turun helaian respons sebagai CSV. Pilih **Import respons CSV** dalam dashboard. Jika Google Forms memuat turun ZIP, ekstrak CSV dahulu. Jangan ubah lajur persetujuan atau 10 lajur item SUS.

## Pilihan: sambungkan terus ke Google Sheets

1. Dalam Google Cloud, aktifkan Google Sheets API dan sediakan akaun perkhidmatan (service account). Buat kelayakan JSON untuk akaun itu jika dibenarkan oleh organisasi. Akses baca kepada fail ini mencukupi. Tiada keperluan menjadikan helaian awam.
2. Dalam Google Sheets, kongsi helaian respons dengan alamat `client_email` akaun perkhidmatan sebagai **Viewer**. Biarkan *General access* sebagai **Restricted**.
3. Dalam Vercel, buka projek Urban Bendang Learning Hub dan tambah pemboleh ubah berikut untuk persekitaran yang hendak digunakan:

   | Nama | Nilai |
   | --- | --- |
   | `SUS_GOOGLE_SHEET_ID` | `1e7q4dlmugBDkEtcG1Y4M-4lGbc9CZxYQ38IMnhXmnco` |
   | `SUS_GOOGLE_SHEET_GID` | `2048167679` |
   | `SUS_GOOGLE_SERVICE_ACCOUNT_JSON` | Keseluruhan kandungan fail JSON akaun perkhidmatan. Masukkan sebagai nilai rahsia dalam Vercel. |

4. Buat deployment baharu selepas pemboleh ubah ditambah. Buka **Dashboard Guru → Kebolehgunaan SUS**. Gunakan **Muat semula daripada Sheets** apabila ada respons baharu.

Simpan JSON hanya dalam tetapan Vercel. Jangan muat naik fail kunci JSON ke GitHub atau kongsi melalui chat. Jika sambungan Google Sheets belum diaktifkan, import CSV masih tersedia.

Paparan menunjukkan purata, median, julat, taburan dan bilangan respons yang dianalisis. Respons tanpa persetujuan yang disahkan atau tanpa 10 jawapan sah tidak dikira. Nama, e-mel dan komen tidak dipaparkan. Skor SUS berada pada skala 0 hingga 100 dan tidak mewakili markah penguasaan murid.
