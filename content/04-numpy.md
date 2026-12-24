---
title: NumPy
level: 1
summary: Menghitung ribuan angka sekaligus dengan array.
---

# Mengenal array {#array 9}

NumPy adalah fondasi hampir semua pustaka data di Python, termasuk Pandas dan Scikit-learn. Intinya satu: **array**, kumpulan angka dengan tipe yang sama yang bisa dihitung sekaligus.

```python
import numpy as np

harga = np.array([25000, 18000, 32000])
jumlah = np.array([3, 5, 2])

print(harga * jumlah)
print((harga * jumlah).sum())
```

```output
[75000 90000 64000]
229000
```

Dengan list biasa, `*` tidak bekerja seperti itu. Kamu harus menulis perulangan. Array lebih ringkas dan jauh lebih cepat, karena perulangannya dikerjakan oleh kode C di balik layar.

Array bisa berdimensi dua, seperti tabel. `shape` memberi tahu ukurannya: baris, lalu kolom.

```python
import numpy as np

nilai = np.array([
    [80, 75, 90],
    [60, 85, 70],
])

print(nilai.shape)
print(nilai.dtype)
print(np.zeros((2, 3)))
print(np.arange(0, 10, 2))
print(np.linspace(0, 1, 5))
```

```output
(2, 3)
int64
[[0. 0. 0.]
 [0. 0. 0.]]
[0 2 4 6 8]
[0.   0.25 0.5  0.75 1.  ]
```

# Operasi vektor dan broadcasting {#broadcasting 10}

Operasi antara array dan satu angka berlaku untuk setiap elemen. NumPy "melebarkan" angka itu agar ukurannya cocok. Ini disebut **broadcasting**.

```python
import numpy as np

suhu_c = np.array([25, 28, 31])
print(suhu_c * 9 / 5 + 32)
```

```output
[77.  82.4 87.8]
```

Broadcasting juga berlaku antara tabel dan satu baris. Contoh berikut memberi bobot berbeda pada tiga ujian.

```python
import numpy as np

nilai = np.array([
    [80, 75, 90],
    [60, 85, 70],
])
bobot = np.array([0.3, 0.3, 0.4])

print(nilai * bobot)
print((nilai * bobot).sum(axis=1))
```

```output
[[24.  22.5 36. ]
 [18.  25.5 28. ]]
[82.5 71.5]
```

Ukuran dibandingkan dari belakang, dan harus sama atau bernilai 1. Kalau tidak cocok, muncul error:

```python error
import numpy as np

print(np.array([1, 2, 3]) + np.array([1, 2]))
```

```output
ValueError: operands could not be broadcast together with shapes (3,) (2,)
```

# Memilih dan menyaring data {#indexing 10}

Untuk array dua dimensi, tulis `[baris, kolom]`. Tanda `:` berarti semuanya.

```python
import numpy as np

nilai = np.array([
    [80, 75, 90],
    [60, 85, 70],
    [95, 88, 92],
])

print(nilai[0, 2])     # baris pertama, kolom ketiga
print(nilai[:, 1])     # seluruh kolom kedua
print(nilai[1:, :2])   # baris kedua ke bawah, dua kolom pertama
```

```output
90
[75 85 88]
[[60 85]
 [95 88]]
```

Yang paling berguna untuk analisis adalah **boolean mask**: buat syarat, lalu pakai untuk menyaring.

```python
import numpy as np

usia = np.array([22, 35, 17, 41, 29])

dewasa_muda = (usia >= 20) & (usia < 40)
print(dewasa_muda)
print(usia[dewasa_muda])
print(dewasa_muda.sum())        # True dihitung 1
print(np.where(usia < 20, "anak", "dewasa"))
```

```output
[ True  True False False  True]
[22 35 29]
3
['dewasa' 'dewasa' 'anak' 'dewasa' 'dewasa']
```

> **Hati-hati:** untuk array, pakai `&`, `|`, dan `~`, bukan `and`, `or`, dan `not`. Beri tanda kurung di setiap syarat.

# Ringkasan statistik dan axis {#agregasi 9}

Fungsi ringkasan bisa dihitung untuk seluruh array, per kolom, atau per baris. `axis=0` meringkas ke bawah (satu hasil per kolom), dan `axis=1` meringkas ke samping (satu hasil per baris).

```python
import numpy as np

penjualan = np.array([
    [120, 95, 143],   # toko A: Jan, Feb, Mar
    [80, 110, 102],   # toko B
])

print("semua    ", penjualan.mean())
print("per bulan", penjualan.mean(axis=0))
print("per toko ", penjualan.sum(axis=1))
print("bulan terbaik tiap toko", penjualan.argmax(axis=1))
```

```output
semua     108.33333333333333
per bulan [100.  102.5 122.5]
per toko  [358 292]
bulan terbaik tiap toko [2 1]
```

Untuk simulasi, buat angka acak dengan `default_rng`. **Seed** membuat hasilnya sama setiap kali dijalankan, sehingga analisismu bisa diulang orang lain.

```python
import numpy as np

rng = np.random.default_rng(42)
tinggi = rng.normal(loc=165, scale=7, size=1000)

print(tinggi.mean().round(1), tinggi.std().round(1))
print(np.percentile(tinggi, [5, 50, 95]).round(1))
```

```output
164.8 6.9
[153.2 165.  176.3]
```

Data kosong ditulis sebagai `np.nan`. Satu saja membuat hasil biasa ikut kosong, jadi NumPy punya versi yang mengabaikannya.

```python
import numpy as np

data = np.array([10, np.nan, 30])
print(data.mean(), np.nanmean(data))
```

```output
nan 20.0
```

# Latihan

Lakukan **standardisasi** pada setiap kolom array berikut: kurangi dengan rata-rata kolomnya, lalu bagi dengan simpangan bakunya. Setelah itu, pastikan rata-rata setiap kolom menjadi 0.

`data = np.array([[170, 65], [160, 55], [180, 80], [175, 72]])`

## Solusi

```python
import numpy as np

data = np.array([[170, 65], [160, 55], [180, 80], [175, 72]])

standar = (data - data.mean(axis=0)) / data.std(axis=0)
print(standar.round(2))
print(np.allclose(standar.mean(axis=0), 0))
```

```output
[[-0.17 -0.33]
 [-1.52 -1.41]
 [ 1.18  1.31]
 [ 0.51  0.44]]
True
```

# Kuis

## Array berukuran `(3, 4)`. Berapa banyak hasil dari `.sum(axis=0)`?

- [ ] 1
- [ ] 3
- [x] 4
- [ ] 12

> `axis=0` meringkas ke bawah, sehingga ada satu hasil untuk setiap kolom.

## Cara yang benar untuk menyaring array `x` yang nilainya antara 10 dan 20?

- [ ] `x[x > 10 and x < 20]`
- [x] `x[(x > 10) & (x < 20)]`
- [ ] `x[x > 10 & x < 20]`
- [ ] `x.filter(10, 20)`

> Array butuh `&`, dan setiap syarat harus berada di dalam tanda kurung karena `&` dikerjakan lebih dulu daripada `>`.

## Apa gunanya seed pada `np.random.default_rng(42)`?

- [ ] Menghasilkan 42 angka
- [ ] Membatasi angka sampai 42
- [x] Membuat hasil acak yang sama setiap kali dijalankan
- [ ] Membuat angka lebih acak

> Dengan seed yang sama, urutan angkanya selalu sama, jadi hasilnya bisa diulang.

## Apa hasil `np.array([1, 2, 3]) * 2`?

- [ ] `[1 2 3 1 2 3]`
- [x] `[2 4 6]`
- [ ] 12
- [ ] Muncul error

> Operasi berlaku untuk setiap elemen. Mengulang isi hanya terjadi pada list biasa.
