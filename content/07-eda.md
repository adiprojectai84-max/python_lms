---
title: Exploratory Data Analysis
level: 2
summary: Mengajukan pertanyaan yang tepat dan mengenali pola di dalam data.
---

# Memulai EDA dengan pertanyaan {#memulai-eda 8}

**Exploratory Data Analysis** (EDA) adalah tahap berkenalan dengan data sebelum menyimpulkan apa pun. Tujuannya bukan membuat grafik sebanyak mungkin, melainkan menjawab pertanyaan, lalu menemukan pertanyaan berikutnya.

Urutan yang bisa dipakai untuk hampir semua dataset:

1. **Apa arti satu baris?** Satu transaksi, satu pelanggan, atau satu hari?
2. **Seberapa lengkap datanya?** Rentang tanggal, data kosong, duplikat.
3. **Bagaimana sebaran setiap kolom?**
4. **Bagaimana hubungan antar kolom?**
5. **Apa yang mengejutkan?** Biasanya di situlah temuannya.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv", parse_dates=["tanggal"])
df["total"] = df["jumlah"] * df["harga"]

print("satu baris per id:", df["id"].is_unique)
print("rentang:", df["tanggal"].min().date(), "sampai", df["tanggal"].max().date())
print("data kosong:", df.isna().sum().sum())
print("total pendapatan:", f"{df['total'].sum():,} ribu rupiah")
```

```output
satu baris per id: True
rentang: 2025-01-01 sampai 2025-12-28
data kosong: 0
total pendapatan: 314,273 ribu rupiah
```

# Memahami sebaran data {#sebaran 10}

Untuk kategori, lihat jumlah dan proporsinya.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv")
print((df["kategori"].value_counts(normalize=True) * 100).round(1))
```

```output
kategori
Makanan       36.7
Fashion       27.7
Elektronik    22.3
Buku          13.3
Name: proportion, dtype: float64
```

Untuk angka, bandingkan rata-rata dengan median. Kalau rata-ratanya jauh lebih besar, artinya ada beberapa nilai yang sangat besar.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv")
df["total"] = df["jumlah"] * df["harga"]

print("rata-rata:", df["total"].mean().round(1))
print("median   :", df["total"].median())
print("skew     :", df["total"].skew().round(2))
print(df["total"].quantile([0.5, 0.9, 0.99]))
```

```output
rata-rata: 523.8
median   : 218.5
skew     : 4.09
0.50     218.50
0.90    1372.00
0.99    3525.87
Name: total, dtype: float64
```

Rata-rata transaksi lebih dari dua kali mediannya. Kalau kamu melaporkan "pelanggan rata-rata belanja Rp524 ribu", gambaran itu keliru, karena separuh transaksi nilainya di bawah Rp219 ribu.

**Skewness** mengukur kemiringan sebaran. Nilai mendekati 0 berarti seimbang, dan nilai positif yang besar berarti ekornya memanjang ke kanan, seperti pendapatan dan harga pada umumnya.

# Hubungan antar kolom {#korelasi 11}

**Korelasi** mengukur seberapa kuat dua angka bergerak bersama secara lurus, dari -1 sampai 1. Nilai 0 berarti tidak ada hubungan lurus.

```python
import pandas as pd

df = pd.read_csv("rumah.csv")
print(df.corr()["harga_juta"].sort_values(ascending=False).round(2))
```

```output
harga_juta        1.00
luas_bangunan     0.91
luas_tanah        0.89
kamar             0.73
usia_bangunan    -0.06
jarak_pusat_km   -0.19
Name: harga_juta, dtype: float64
```

Dataset [rumah.csv](/data/rumah.csv) berisi 300 rumah fiktif. Luas bangunan berhubungan sangat kuat dengan harga. Usia bangunan tampak hampir tidak berpengaruh.

Jangan berhenti di situ. Pengaruh sebuah kolom bisa tertutup kolom lain yang lebih kuat. Coba bandingkan hanya rumah dengan ukuran yang mirip.

```python
import pandas as pd

df = pd.read_csv("rumah.csv")
mirip = df[df["luas_bangunan"].between(85, 105)]

print(len(mirip), "rumah")
print(mirip.corr()["harga_juta"][["usia_bangunan", "jarak_pusat_km"]].round(2))
```

```output
78 rumah
usia_bangunan    -0.36
jarak_pusat_km   -0.52
Name: harga_juta, dtype: float64
```

Setelah ukurannya disamakan, usia dan jarak ke pusat kota terlihat menurunkan harga.

> **Ingat:** korelasi bukan sebab-akibat. Penjualan es krim dan jumlah orang tenggelam sama-sama naik saat cuaca panas, tetapi es krim bukan penyebabnya.

# Membandingkan kelompok dengan pivot table {#pivot 10}

`pivot_table` meringkas data menurut dua kategori sekaligus.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv")
df["total"] = df["jumlah"] * df["harga"]

tabel = df.pivot_table(index="kota", columns="kategori", values="total", aggfunc="sum")
print(tabel)
```

```output
kategori  Buku  Elektronik  Fashion  Makanan
kota
Bandung   2304       35502    14119     5625
Jakarta   3872       90582    24010     7292
Makassar  1488       14520     5777     1988
Medan     1908       19268     7191     5298
Surabaya  2232       53811    11440     6046
```

Untuk data berdasarkan waktu, kelompokkan per bulan dengan `resample`.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv", parse_dates=["tanggal"])
df["total"] = df["jumlah"] * df["harga"]

bulanan = df.resample("MS", on="tanggal").agg(
    transaksi=("id", "count"), pendapatan=("total", "sum")
)
print(bulanan)
```

```output
            transaksi  pendapatan
tanggal
2025-01-01         37       22370
2025-02-01         33       19268
2025-03-01         73       29145
2025-04-01         40       29648
2025-05-01         38       20594
2025-06-01         46       25849
2025-07-01         47       15007
2025-08-01         40       25653
2025-09-01         46       25793
2025-10-01         51       30407
2025-11-01         72       27972
2025-12-01         77       42567
```

Dua angka ini perlu dibaca bersama. Maret punya transaksi terbanyak kedua, tetapi pendapatannya hampir sama dengan April yang transaksinya jauh lebih sedikit. Pendapatan sangat dipengaruhi oleh berapa banyak barang elektronik yang kebetulan terjual.

# Latihan

Apakah pelanggan yang lebih tua belanja lebih banyak? Bagi `usia` dalam `penjualan.csv` menjadi tiga kelompok (sampai 25, 26 sampai 35, di atas 35), lalu bandingkan jumlah transaksi, rata-rata, dan median `total`-nya.

## Solusi

```python
import pandas as pd

df = pd.read_csv("penjualan.csv")
df["total"] = df["jumlah"] * df["harga"]
df["kelompok"] = pd.cut(
    df["usia"], [0, 25, 35, 100], labels=["sampai 25", "26-35", "di atas 35"]
)

print(
    df.groupby("kelompok", observed=True)["total"]
    .agg(["count", "mean", "median"])
    .round(0)
)
print("korelasi:", df["usia"].corr(df["total"]).round(3))
```

```output
            count   mean  median
kelompok
sampai 25     116  604.0   227.0
26-35         278  473.0   216.0
di atas 35    206  547.0   222.0
korelasi: 0.003
```

Korelasinya nyaris nol. Perbedaan rata-rata antar kelompok lebih mungkin berasal dari beberapa transaksi besar daripada dari usia.

# Kuis

## Rata-rata gaji jauh lebih tinggi daripada mediannya. Apa artinya?

- [ ] Datanya salah
- [x] Ada sebagian kecil gaji yang sangat tinggi
- [ ] Sebagian besar orang bergaji di atas rata-rata
- [ ] Sebarannya simetris

> Nilai yang sangat besar menarik rata-rata ke atas, sedangkan median tetap di tengah.

## Korelasi antara dua kolom adalah -0.85. Bagaimana membacanya?

- [ ] Hubungannya lemah
- [ ] Tidak ada hubungan
- [x] Hubungannya kuat dan berlawanan arah
- [ ] Kolom pertama menyebabkan kolom kedua turun

> Tanda minus menunjukkan arah, dan angka 0.85 menunjukkan kekuatannya. Korelasi tidak membuktikan sebab-akibat.

## Pertanyaan apa yang sebaiknya dijawab paling awal dalam EDA?

- [ ] Model apa yang akan dipakai?
- [x] Apa yang diwakili oleh satu baris data?
- [ ] Warna apa yang cocok untuk grafiknya?
- [ ] Berapa akurasi yang diharapkan?

> Tanpa mengetahui arti satu baris, kamu mudah salah menghitung, misalnya mengira jumlah transaksi sebagai jumlah pelanggan.

## Apa kegunaan `pivot_table`?

- [ ] Mengurutkan data
- [ ] Menghapus baris ganda
- [x] Meringkas nilai menurut dua kategori sekaligus
- [ ] Menggambar grafik

> Satu kategori menjadi baris, satu lagi menjadi kolom, dan isinya adalah hasil ringkasan.
