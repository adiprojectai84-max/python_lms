---
title: Pandas Dasar
level: 1
summary: Membaca, memilih, dan meringkas data berbentuk tabel.
---

# DataFrame dan membaca CSV {#dataframe 10}

Pandas mengolah data berbentuk tabel. Tabelnya disebut **DataFrame**, dan setiap kolomnya disebut **Series**.

```python
import pandas as pd

df = pd.DataFrame({
    "produk": ["Kopi", "Teh", "Batik"],
    "harga": [95, 28, 285],
    "stok": [120, 200, 40],
})
print(df)
```

```output
  produk  harga  stok
0   Kopi     95   120
1    Teh     28   200
2  Batik    285    40
```

Biasanya data dibaca dari berkas. Mulai dari sini, kita memakai [penjualan.csv](/data/penjualan.csv), berisi 600 transaksi toko online fiktif. Harganya dalam ribuan rupiah. Unduh berkasnya, lalu di Colab klik ikon folder di sisi kiri dan seret berkas itu ke sana.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv", parse_dates=["tanggal"])

print(df.shape)
print(df.head())
```

```output
(600, 8)
   id    tanggal     kota kategori  jumlah  harga  usia  rating
0   1 2025-01-01  Jakarta  Makanan       1    103    31       4
1   2 2025-01-01  Jakarta  Makanan       1     73    20       4
2   3 2025-01-02  Bandung  Fashion       2    224    51       2
3   4 2025-01-02    Medan     Buku       1     64    26       5
4   5 2025-01-03  Jakarta  Fashion       1    218    29       3
```

Tiga perintah pertama setiap kali bertemu data baru: `df.head()` untuk melihat isinya, `df.info()` untuk melihat tipe dan data kosong, dan `df.describe()` untuk ringkasan angkanya. Di contoh berikut kita hanya menampilkan tipenya. Kalau Pandas di komputermu masih versi 2, kolom teks tertulis `object`, bukan `str`.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv", parse_dates=["tanggal"])
print(df.dtypes)
print(df[["jumlah", "harga", "usia"]].describe().round(1))
```

```output
id                   int64
tanggal     datetime64[us]
kota                   str
kategori               str
jumlah               int64
harga                int64
usia                 int64
rating               int64
dtype: object
       jumlah   harga   usia
count   600.0   600.0  600.0
mean      1.8   299.2   32.2
std       0.9   370.8    7.6
min       1.0    28.0   17.0
25%       1.0    67.8   27.0
50%       1.0   134.0   32.0
75%       2.0   308.0   37.2
max       4.0  2272.0   57.0
```

# Memilih kolom dan baris {#memilih-data 11}

Satu nama kolom memberi Series, dan daftar nama kolom memberi DataFrame.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv", parse_dates=["tanggal"])

print(df["harga"].mean().round(1))
print(df[["kota", "harga"]].head(3))
```

```output
299.2
      kota  harga
0  Jakarta    103
1  Jakarta     73
2  Bandung    224
```

Menyaring baris memakai boolean mask, sama seperti di NumPy.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv", parse_dates=["tanggal"])

mahal = df[(df["harga"] > 1000) & (df["kota"] == "Bandung")]
print(len(mahal))
print(mahal[["tanggal", "kategori", "harga"]].head(3))

dua_kota = df[df["kota"].isin(["Medan", "Makassar"])]
print(len(dua_kota))
```

```output
10
      tanggal    kategori  harga
63 2025-02-23  Elektronik   1662
74 2025-03-02  Elektronik   1065
76 2025-03-02  Elektronik   1216
146
```

`loc` memilih dengan nama, dan `iloc` dengan posisi.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv", parse_dates=["tanggal"])

print(df.loc[df["rating"] == 1, ["kota", "kategori"]].head(3))
print(df.iloc[0, 1])
```

```output
       kota kategori
24    Medan     Buku
78  Jakarta  Makanan
79  Bandung  Fashion
2025-01-01 00:00:00
```

> **Hati-hati:** untuk mengubah sebagian data, lakukan dalam satu langkah: `df.loc[syarat, "kolom"] = nilai`. Bentuk `df[syarat]["kolom"] = nilai` mengubah salinan, sehingga data aslinya tetap.

# Kolom baru dan pengurutan {#kolom-baru 9}

Kolom baru dihitung dari kolom lain tanpa perulangan.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv", parse_dates=["tanggal"])

df["total"] = df["jumlah"] * df["harga"]
df["bulan"] = df["tanggal"].dt.month

terbesar = df.sort_values("total", ascending=False)
print(terbesar[["tanggal", "kota", "kategori", "total"]].head())
```

```output
       tanggal      kota    kategori  total
176 2025-04-25   Jakarta  Elektronik   9088
538 2025-12-07   Jakarta  Elektronik   5348
171 2025-04-21  Surabaya  Elektronik   5156
195 2025-05-09   Jakarta  Elektronik   5120
175 2025-04-24   Bandung  Elektronik   4425
```

`.dt` membuka fungsi tanggal, dan `.str` membuka fungsi teks. Untuk membagi angka menjadi kelompok, pakai `pd.cut`.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv")

df["kelompok"] = pd.cut(
    df["usia"], bins=[0, 25, 40, 100], labels=["muda", "dewasa", "matang"]
)
print(df["kelompok"].value_counts())
```

```output
kelompok
dewasa    402
muda      116
matang     82
Name: count, dtype: int64
```

# Meringkas dengan groupby {#groupby 12}

`groupby` membagi data ke dalam kelompok, menghitung sesuatu untuk setiap kelompok, lalu menyatukan hasilnya. Kalau kamu pernah memakai SQL, ini sama dengan `GROUP BY`.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv")
df["total"] = df["jumlah"] * df["harga"]

print(df.groupby("kategori")["total"].sum().sort_values(ascending=False))
```

```output
kategori
Elektronik    213683
Fashion        62537
Makanan        26249
Buku           11804
Name: total, dtype: int64
```

Hitung beberapa ringkasan sekaligus dengan `agg`, dan beri nama setiap kolomnya.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv")
df["total"] = df["jumlah"] * df["harga"]

ringkasan = df.groupby("kota").agg(
    transaksi=("id", "count"),
    pendapatan=("total", "sum"),
    rata_rating=("rating", "mean"),
)
print(ringkasan.sort_values("pendapatan", ascending=False).round(2))
```

```output
          transaksi  pendapatan  rata_rating
kota
Jakarta         198      125756         3.92
Surabaya        118       73529         4.07
Bandung         138       57550         3.81
Medan            90       33665         4.00
Makassar         56       23773         3.89
```

Data dari dua tabel digabung dengan `merge`.

```python
import pandas as pd

df = pd.read_csv("penjualan.csv")
wilayah = pd.DataFrame({
    "kota": ["Jakarta", "Bandung", "Surabaya", "Medan", "Makassar"],
    "pulau": ["Jawa", "Jawa", "Jawa", "Sumatra", "Sulawesi"],
})

gabung = df.merge(wilayah, on="kota", how="left")
print(gabung.groupby("pulau")["id"].count())
```

```output
pulau
Jawa        454
Sulawesi     56
Sumatra      90
Name: id, dtype: int64
```

`how="left"` mempertahankan semua transaksi walau kotanya tidak ada di tabel wilayah.

# Latihan

Dari `penjualan.csv`, cari kategori dengan pendapatan (`jumlah * harga`) tertinggi di setiap kota.

## Solusi

```python
import pandas as pd

df = pd.read_csv("penjualan.csv")
df["total"] = df["jumlah"] * df["harga"]

per_kota = df.groupby(["kota", "kategori"], as_index=False)["total"].sum()
teratas = per_kota.sort_values("total", ascending=False).drop_duplicates("kota")
print(teratas)
```

```output
        kota    kategori  total
5    Jakarta  Elektronik  90582
17  Surabaya  Elektronik  53811
1    Bandung  Elektronik  35502
13     Medan  Elektronik  19268
9   Makassar  Elektronik  14520
```

# Kuis

## Apa perbedaan `df["harga"]` dan `df[["harga"]]`?

- [ ] Tidak ada bedanya
- [x] Yang pertama Series, yang kedua DataFrame
- [ ] Yang pertama DataFrame, yang kedua Series
- [ ] Yang kedua muncul error

> Satu nama memberi satu kolom (Series). Daftar nama memberi tabel (DataFrame), walau isinya hanya satu kolom.

## Cara yang benar untuk mengubah rating 1 menjadi 0?

- [ ] `df[df["rating"] == 1]["rating"] = 0`
- [x] `df.loc[df["rating"] == 1, "rating"] = 0`
- [ ] `df["rating"] == 1 = 0`
- [ ] `df.rating(1) = 0`

> `loc` memilih baris dan kolom dalam satu langkah, jadi yang berubah adalah data aslinya.

## Apa yang dihasilkan `df.groupby("kota")["total"].mean()`?

- [ ] Rata-rata total seluruh data
- [x] Rata-rata total untuk setiap kota
- [ ] Jumlah kota
- [ ] Total tertinggi setiap kota

> Data dibagi per kota, lalu rata-ratanya dihitung di setiap kelompok.

## Saat `merge` dengan `how="left"`, apa yang terjadi pada baris kiri yang tidak punya pasangan?

- [ ] Dihapus
- [x] Tetap ada, dan kolom dari tabel kanan berisi NaN
- [ ] Muncul error
- [ ] Digandakan

> `left` mempertahankan semua baris tabel kiri. Untuk membuang yang tidak berpasangan, pakai `how="inner"`.

## Perintah mana yang menampilkan tipe setiap kolom sekaligus jumlah data yang tidak kosong?

- [ ] `df.head()`
- [x] `df.info()`
- [ ] `df.shape`
- [ ] `df.describe()`

> `info()` menampilkan nama kolom, jumlah data yang terisi, dan tipenya.
