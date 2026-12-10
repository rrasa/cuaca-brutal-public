<p align="center"><img src="assets/favicon.svg" width="60" height="60" alt="Logo CUACA.BRUTAL"></p>

<h1 align="center">CUACA.BRUTAL</h1>

<p align="center">Prakiraan cuaca Indonesia dan dunia dalam dashboard bergaya neo-brutalis.</p>

<p align="center"><strong><a href="https://cuaca-brutal.vercel.app/">Buka situs di Vercel</a></strong> · <a href="#jalankan-secara-lokal">Jalankan secara lokal</a> · <a href="#struktur-proyek">Struktur proyek</a></p>

## Fitur utama

| Fitur | Yang bisa dicoba |
| --- | --- |
| **Cuaca saat ini** | Cari kota atau kode pos. Lihat suhu dan suhu terasa, angin, kelembapan, indeks UV, serta tekanan udara. Ganti satuan ke °C atau °F. |
| **Prakiraan lima hari** | Lihat suhu maksimum, suhu minimum, dan kondisi harian dalam waktu setempat. |
| **Peta interaktif** | Pilih lapisan suhu, curah hujan, atau angin. Geser linimasa hingga +24 jam dan klik penanda untuk melihat prakiraan di lokasi terpilih. |
| **Perbandingan dua kota** | Bandingkan metrik cuaca secara berdampingan. Grafik dan tabel menampilkan tren suhu atau hujan setiap tiga jam hingga +24 jam. |
| **Favorit dan GPS** | Simpan lokasi lewat tombol bintang. Gunakan GPS untuk memuat prakiraan di sekitar Anda. |
| **Animasi cuaca** | Coba enam preset Canvas, atur kecepatan, atau buka panel **Hook** untuk mempratinjau HTML/SVG kustom. |

## Jalankan secara lokal

Prasyaratnya adalah Python 3 dan browser modern. Situs ini memakai HTML, CSS, dan JavaScript serta berjalan melalui server statis tanpa langkah build.

```sh
git clone https://github.com/rrasa/cuaca-brutal-public.git
cd cuaca-brutal-public
python -m http.server 4173 --bind 127.0.0.1
```

Buka [http://127.0.0.1:4173](http://127.0.0.1:4173). Di macOS atau Linux, gunakan `python3` jika perintah `python` belum tersedia. Koneksi internet diperlukan untuk pencarian global dan pembaruan prakiraan.

## Data cuaca dan privasi

- **Prakiraan dan pencarian** menggunakan Open-Meteo. Peta menggambarkan prakiraan model di titik yang dipilih. [Dokumentasi prakiraan](https://open-meteo.com/en/docs) · [Dokumentasi geocoding](https://open-meteo.com/en/docs/geocoding-api) · [Ketentuan penggunaan](https://open-meteo.com/en/terms)
- **Saat API gagal**, prakiraan tersimpan dapat ditampilkan hingga 24 jam sejak diambil. Kota pilihan dapat menampilkan angka contoh dengan label **Mode Demo** jika data tersimpan juga tidak tersedia.
- **GPS** hanya diminta saat tombol **Gunakan GPS** ditekan. Browser memerlukan izin lokasi dan halaman HTTPS atau localhost. Koordinat dibulatkan menjadi dua desimal sebelum dikirim ke Open-Meteo. Lokasi GPS hanya disimpan lintas sesi jika ditambahkan ke favorit.
- **Preferensi dan favorit** disimpan di browser. Favorit yang tersimpan di localhost dan situs produksi menggunakan penyimpanan masing-masing.

## Struktur proyek

| Berkas | Tanggung jawab |
| --- | --- |
| `index.html`, `styles.css` | Struktur dashboard, tampilan responsif, dan gaya visual. |
| `app.js` | Prakiraan, pencarian lokasi, satuan suhu, dan peta Leaflet. |
| `location-tools.js` | Penyimpanan favorit dan deteksi lokasi GPS. |
| `comparison.js` | Pemilih kota pembanding, grafik tren, dan tabel data. |
| `weather-animation.js` | Mesin Canvas, kontrol pemutaran, dan hook animasi. |
| `assets/` | Pustaka Leaflet, font, data garis pantai, dan atribusi aset. |

<details>
<summary>Memasang animasi kustom dari JavaScript</summary>

Panggil `window.mountCustomWeatherAnim(fn)` setelah `weather-animation.js` dimuat. Tambahkan elemen atau pemutar Lottie, Rive, atau Three.js ke `container` dari callback tersebut.

```js
const unmount = window.mountCustomWeatherAnim(({ container, type, signal }) => {
  const label = document.createElement("div");
  label.textContent = type;
  container.append(label);

  container.addEventListener("weatheranimationchange", ({ detail }) => {
    label.textContent = detail.type;
  }, { signal });
});

// Kembalikan animasi bawaan dengan memanggil unmount().
```

Callback menerima keadaan awal `type`, `preview`, `playing`, `speed`, dan `signal`. Dengarkan `weatherplaybackchange` untuk menyinkronkan pemutar dengan kontrol putar dan kecepatan. Jika pemutar memiliki sumber daya sendiri, kembalikan fungsi pembersihan dari callback.

</details>

## Atribusi

- Peta interaktif memakai [Leaflet](https://leafletjs.com/). Garis pantai berasal dari [Natural Earth](https://www.naturalearthdata.com/).
- Tipografi memakai Space Grotesk dan Space Mono. Lisensi pustaka dan font tersedia di [`assets/`](assets/).
