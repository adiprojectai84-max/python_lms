---
title: Data Cleaning
level: 2
summary: Menemukan dan membereskan data yang kosong, ganda, atau salah tulis.
---

# Menemukan masalah dalam data {#menemukan-masalah 9}

Data mentah hampir selalu bermasalah. Kalau langsung dianalisis, kesimpulannya ikut salah. Modul ini memakai [penjualan_kotor.csv](/data/penjualan_kotor.csv), yang sengaja dibuat berantakan.

Mulailah dengan melihat, bukan memperbaiki.

```python
import pandas as pd

df = pd.read_csv("penjualan_kotor.csv")

print(df.shape)
print(df.dtypes)
print(df.isna().sum())
```

```output
(63, 7)
id            int64
tanggal         str
kota            str
kategori        str
jumlah        int64
harga           str
usia        float64
dtype: object
id          0
tanggal     0
kota        4
kategori    0
jumlah      0
harga       0
usia        8
dtype: int64
```

Dua hal langsung terlihat. Kolom `harga` dan `tanggal` terbaca sebagai teks, dan ada data kosong di `kota` dan `usia`. Sekarang periksa isi kolom teksnya.

```python
import pandas as pd

df = pd.read_csv("penjualan_kotor.csv")

print(df["kota"].unique())
print(df["harga"].head(3).tolist())
print(df["usia"].describe().round(1))
print("baris ganda:", df.duplicated().sum())
```

```output
<StringArray>
[     'Medan',   'SURABAYA',    'Jakarta',   'Surabaya',    'Bandung',
      'MEDAN',   'Makassar',          nan,   'makassar',  ' Jakarta ',
 ' Makassar ',   'surabaya',    'BANDUNG',    'JAKARTA',    'bandung',
    'jakarta',  ' Bandung ']
Length: 17, dtype: str
['Rp 64.000', 'Rp 782.000', 'Rp 71.000']
count     55.0
mean      35.0
std       28.2
min        3.0
25%       26.0
50%       32.0
75%       37.0
max      230.0
Name: usia, dtype: float64
baris ganda: 3
```

Catatan kita bertambah: penulisan kota tidak seragam, harga memuat tulisan `Rp`, ada usia 230 tahun, dan ada baris ganda. Tulis daftar masalah seperti ini sebelum mulai memperbaiki.

# Merapikan teks dan tipe data {#tipe-dan-teks 11}

Fungsi teks Pandas ada di bawah `.str`. Untuk kota, buang spasi di ujung, lalu samakan huruf besarnya.

```python
import pandas as pd

df = pd.read_csv("penjualan_kotor.csv")

df["kota"] = df["kota"].str.strip().str.title()
print(df["kota"].value_counts())
```

```output
kota
Jakarta     19
Surabaya    13
Bandung     12
Medan       10
Makassar     5
Name: count, dtype: int64
```

Untuk harga, buang semua karakter yang bukan angka, lalu ubah ke integer.

```python
import pandas as pd

df = pd.read_csv("penjualan_kotor.csv")

df["harga"] = df["harga"].str.replace(r"\D", "", regex=True).astype(int)
print(df["harga"].head(3).tolist())
```

```output
[64000, 782000, 71000]
```

`\D` berarti karakter selain angka. Cara ini aman di sini karena harganya bilangan bulat. Kalau ada angka desimal, tanda komanya ikut terbuang dan nilainya menjadi salah.

Untuk tanggal, `errors="coerce"` mengubah yang tidak bisa dibaca menjadi kosong (`NaT`), bukan menghentikan program.

```python
import pandas as pd

df = pd.read_csv("penjualan_kotor.csv")

tanggal = pd.to_datetime(df["tanggal"], errors="coerce")
print(tanggal.isna().sum(), "tanggal tidak terbaca")
print(df.loc[tanggal.isna(), "tanggal"].unique())
```

```output
2 tanggal tidak terbaca
<StringArray>
['tidak diketahui']
Length: 1, dtype: str
```

> **Hati-hati:** setelah memakai `errors="coerce"`, selalu hitung berapa yang menjadi kosong. Kalau jumlahnya besar, format yang kamu kira benar mungkin salah.

# Menangani data kosong {#data-kosong 10}

Ada dua pilihan utama: buang barisnya, atau isi dengan perkiraan. Yang tepat tergantung pada alasan datanya kosong dan seberapa banyak jumlahnya.

```python
import pandas as pd

df = pd.read_csv("penjualan_kotor.csv")

print((df.isna().mean() * 100).round(1))
print("semua baris          ", len(df))
print("tanpa kota kosong    ", len(df.dropna(subset=["kota"])))
print("tanpa data kosong apa pun", len(df.dropna()))
```

```output
id           0.0
tanggal      0.0
kota         6.3
kategori     0.0
jumlah       0.0
harga        0.0
usia        12.7
dtype: float64
semua baris           63
tanpa kota kosong     59
tanpa data kosong apa pun 51
```

`dropna()` tanpa `subset` membuang baris yang kosong di kolom mana saja, dan bisa menghabiskan banyak data.

Untuk angka, **median** sering lebih aman daripada rata-rata karena tidak terseret nilai ekstrem.

```python
import pandas as pd

df = pd.read_csv("penjualan_kotor.csv")

print("rata-rata:", round(df["usia"].mean(), 1))
print("median   :", df["usia"].median())

df["usia_kosong"] = df["usia"].isna()
df["usia"] = df["usia"].fillna(df["usia"].median())
print(df["usia"].isna().sum())
```

```output
rata-rata: 35.0
median   : 32.0
0
```

Kolom `usia_kosong` mencatat baris mana yang diisi, sehingga kamu masih bisa memeriksa pengaruhnya nanti.

| Situasi | Pilihan yang masuk akal |
| --- | --- |
| Sedikit yang kosong dan acak | Buang barisnya |
| Angka, cukup banyak yang kosong | Isi dengan median, beri penanda |
| Kategori | Isi dengan "Tidak diketahui" |
| Sebagian besar kosong | Pertimbangkan membuang kolomnya |

# Duplikat dan outlier {#duplikat-outlier 11}

Baris ganda membuat total membengkak. `drop_duplicates` menyimpan yang pertama.

```python
import pandas as pd

df = pd.read_csv("penjualan_kotor.csv")

print(len(df), "->", len(df.drop_duplicates()))
print("id ganda:", df["id"].duplicated().sum())
```

```output
63 -> 60
id ganda: 3
```

**Outlier** adalah nilai yang sangat jauh dari yang lain. Cara umum menemukannya adalah aturan **IQR**: nilai di luar 1,5 kali jarak antar kuartil dianggap mencurigakan.

```python
import pandas as pd

df = pd.read_csv("penjualan_kotor.csv").drop_duplicates()

q1, q3 = df["usia"].quantile([0.25, 0.75])
iqr = q3 - q1
bawah, atas = q1 - 1.5 * iqr, q3 + 1.5 * iqr

print(f"batas wajar: {bawah:.1f} sampai {atas:.1f}")
print(df.loc[(df["usia"] < bawah) | (df["usia"] > atas), ["id", "usia"]])
```

```output
batas wajar: 9.5 sampai 53.5
     id   usia
1    14   55.0
17  273  230.0
30  355    3.0
```

Outlier tidak otomatis salah. Aturan ini ikut menandai usia 55, padahal itu wajar. Sebaliknya, usia 230 dan 3 jelas keliru untuk pembeli, sehingga boleh dikosongkan. Transaksi yang sangat besar bisa jadi pelanggan terpentingmu. Tanyakan dulu: *mungkinkah ini terjadi?*

# Latihan

Satukan semua langkah menjadi fungsi `bersihkan(df)` untuk `penjualan_kotor.csv`: buang duplikat, rapikan kota, ubah harga menjadi angka, ubah tanggal, kosongkan usia di luar 10 sampai 100 tahun, lalu isi usia dengan median. Buang baris yang tanggal atau kotanya kosong.

## Solusi

```python
import pandas as pd

def bersihkan(df):
    df = df.drop_duplicates().copy()
    df["kota"] = df["kota"].str.strip().str.title()
    df["harga"] = df["harga"].str.replace(r"\D", "", regex=True).astype(int)
    df["tanggal"] = pd.to_datetime(df["tanggal"], errors="coerce")
    df.loc[~df["usia"].between(10, 100), "usia"] = None
    df["usia"] = df["usia"].fillna(df["usia"].median())
    return df.dropna(subset=["tanggal", "kota"])

bersih = bersihkan(pd.read_csv("penjualan_kotor.csv"))
print(bersih.shape)
print(bersih.isna().sum().sum(), "data kosong")
print(sorted(bersih["kota"].unique()))
```

```output
(54, 7)
0 data kosong
['Bandung', 'Jakarta', 'Makassar', 'Medan', 'Surabaya']
```

# Kuis

## Mengapa median sering dipilih untuk mengisi data kosong?

- [ ] Selalu lebih besar daripada rata-rata
- [x] Tidak mudah terpengaruh nilai ekstrem
- [ ] Lebih cepat dihitung
- [ ] Menghasilkan bilangan bulat

> Satu usia 230 tahun menggeser rata-rata, tetapi hampir tidak mengubah median.

## Apa yang dilakukan `pd.to_datetime(kolom, errors="coerce")` pada nilai yang tidak bisa dibaca?

- [ ] Menghentikan program
- [x] Mengubahnya menjadi kosong (NaT)
- [ ] Membiarkannya sebagai teks
- [ ] Mengisinya dengan tanggal hari ini

> Karena itu, hitung jumlah NaT setelahnya untuk mengetahui berapa data yang gagal dibaca.

## Kamu menemukan transaksi 20 kali lebih besar dari biasanya. Apa langkah pertama yang tepat?

- [ ] Langsung hapus karena outlier
- [ ] Ganti dengan rata-rata
- [x] Periksa apakah nilai itu mungkin benar terjadi
- [ ] Abaikan saja

> Outlier bisa berupa kesalahan input, bisa juga informasi terpenting dalam datamu.

## Apa akibat memanggil `df.dropna()` tanpa `subset`?

- [ ] Hanya kolom pertama yang diperiksa
- [ ] Kolom yang kosong dihapus
- [x] Semua baris yang punya minimal satu data kosong dibuang
- [ ] Data kosong diisi nol

> Pada tabel dengan banyak kolom, perintah ini bisa membuang sebagian besar data.
