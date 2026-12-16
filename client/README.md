# Client CafeIN

Repositori CafeIN saat ini menggunakan struktur aplikasi React + Vite di direktori root, dengan kode antarmuka di `src/` dan dependensi pada `package.json`.

Folder `client/` ini disediakan sebagai penanda batas tanggung jawab/ruang pengembangan sisi klien untuk memenuhi struktur dokumentasi proyek. Jangan memindahkan atau menggandakan `src/` ke folder ini tanpa keputusan tim dan perubahan konfigurasi build yang terencana.

Variabel lingkungan frontend yang digunakan harus dicocokkan dengan `src/supabaseClient.js`. Contoh variabel disediakan pada `.env.example` di root.
