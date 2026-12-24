---
title: Fungsi
level: 1
summary: Membungkus kode supaya bisa dipakai ulang dan mudah diuji.
---

# Membuat dan memanggil fungsi {#membuat-fungsi 9}

Kalau kamu menyalin kode yang sama untuk ketiga kalinya, saatnya membuat fungsi. `def` membuatnya, dan `return` mengirim hasilnya kembali.

```python
def hitung_total(harga, jumlah):
    """Total harga sebelum pajak."""
    return harga * jumlah

print(hitung_total(25000, 3))
print(hitung_total(18000, 2) + 5000)
```

```output
75000
41000
```

Teks di baris pertama disebut **docstring**. Isinya muncul saat orang lain mengetik `help(hitung_total)`.

`return` berbeda dengan `print`. `print` hanya menampilkan, sehingga hasilnya tidak bisa dipakai lagi.

```python
def tampilkan(x):
    print(x * 2)

hasil = tampilkan(5)
print(hasil)          # tidak ada yang dikembalikan
```

```output
10
None
```

Fungsi bisa mengembalikan beberapa nilai sekaligus.

```python
def ringkas(data):
    return min(data), max(data), sum(data) / len(data)

terkecil, terbesar, rata = ringkas([4, 8, 15, 16, 23, 42])
print(terkecil, terbesar, rata)
```

```output
4 42 18.0
```

# Parameter bawaan dan nama argumen {#parameter 9}

Beri nilai bawaan pada parameter yang jarang diubah. Saat memanggil, sebutkan namanya supaya jelas.

```python
def harga_akhir(harga, diskon=0, pajak=0.11):
    return harga * (1 - diskon) * (1 + pajak)

print(harga_akhir(100_000))
print(harga_akhir(100_000, diskon=0.2))
print(harga_akhir(100_000, pajak=0, diskon=0.5))
```

```output
111000.00000000001
88800.00000000001
50000.0
```

Ekor `00000000001` itu selisih bilangan desimal yang sudah dibahas di modul pertama. Rapikan dengan `round()` saat ditampilkan.

Pola parameter seperti ini ada di hampir semua pustaka data. Contohnya, `pd.read_csv("data.csv", sep=";")`.

Variabel yang dibuat di dalam fungsi hanya hidup di dalam fungsi itu.

```python error
def hitung():
    rahasia = 42
    return rahasia

hitung()
print(rahasia)
```

```output
NameError: name 'rahasia' is not defined
```

> **Hati-hati:** jangan pakai list sebagai nilai bawaan, seperti `def f(x=[])`. List itu dibuat sekali dan dipakai bersama oleh semua pemanggilan. Tulis `x=None`, lalu buat list baru di dalamnya.

# Lambda, sorted, dan map {#lambda 8}

**Lambda** adalah fungsi kecil tanpa nama. Biasanya dipakai sebagai argumen untuk fungsi lain, misalnya menentukan dasar pengurutan.

```python
produk = [("Kopi", 95000), ("Teh", 28000), ("Batik", 285000)]

print(sorted(produk, key=lambda p: p[1]))
print(max(produk, key=lambda p: p[1])[0])
```

```output
[('Teh', 28000), ('Kopi', 95000), ('Batik', 285000)]
Batik
```

`map` menerapkan sebuah fungsi ke semua isi list.

```python
teks = ["10", "25", "7"]
print(list(map(int, teks)))
print(sum(map(int, teks)))
```

```output
[10, 25, 7]
42
```

Di Pandas, kamu akan bertemu pola yang sama lewat `.apply()`. Kalau lambda mulai lebih dari satu ide, beri nama dengan `def` saja.

# Menangani error {#error 9}

Data dari luar tidak selalu sesuai harapan. `try` dan `except` membuat program tetap berjalan saat ada yang gagal.

```python
def ke_angka(teks):
    try:
        return float(teks)
    except ValueError:
        return None

mentah = ["12.5", "tidak ada", "8"]
print([ke_angka(t) for t in mentah])
```

```output
[12.5, None, 8.0]
```

Sebutkan jenis error yang kamu tangani. `except:` tanpa jenis akan menelan semua kesalahan, termasuk salah ketik di kodemu sendiri.

Kalau fungsi menerima nilai yang tidak masuk akal, hentikan dengan `raise` dan jelaskan masalahnya.

```python error
def rata_rata(data):
    if not data:
        raise ValueError("Data kosong, rata-rata tidak bisa dihitung")
    return sum(data) / len(data)

rata_rata([])
```

```output
ValueError: Data kosong, rata-rata tidak bisa dihitung
```

# Latihan

Buat fungsi `kategori_usia(usia)` yang mengembalikan `"remaja"` untuk usia di bawah 20, `"dewasa"` untuk 20 sampai 59, dan `"lansia"` untuk 60 ke atas. Kalau usianya negatif, munculkan `ValueError`. Coba dengan daftar `[15, 34, 71]`.

## Solusi

```python
def kategori_usia(usia):
    if usia < 0:
        raise ValueError("Usia tidak boleh negatif")
    if usia < 20:
        return "remaja"
    if usia < 60:
        return "dewasa"
    return "lansia"

print([kategori_usia(u) for u in [15, 34, 71]])
```

```output
['remaja', 'dewasa', 'lansia']
```

# Kuis

## Fungsi tanpa `return` mengembalikan apa?

- [ ] 0
- [ ] Teks kosong
- [x] None
- [ ] Muncul error

> Kalau tidak ada `return`, Python mengembalikan `None`.

## Diberikan `def f(a, b=2): return a * b`. Apa hasil `f(5)`?

- [ ] 5
- [x] 10
- [ ] 7
- [ ] Muncul error karena `b` tidak diisi

> `b` memakai nilai bawaannya, yaitu 2.

## Apa yang dilakukan `sorted(data, key=lambda x: x[1])`?

- [ ] Mengambil elemen kedua dari data
- [x] Mengurutkan berdasarkan elemen kedua setiap isi
- [ ] Mengurutkan dari yang terbesar
- [ ] Menghapus elemen pertama

> `key` menentukan nilai yang dibandingkan. Di sini, elemen dengan indeks 1.

## Mengapa `except ValueError:` lebih baik daripada `except:` saja?

- [ ] Lebih cepat dijalankan
- [ ] `except:` tidak bisa dipakai di Python 3
- [x] Kesalahan lain yang tidak terduga tetap terlihat
- [ ] Pesan error-nya lebih panjang

> `except:` menangkap semuanya, sehingga salah ketik pun ikut tersembunyi dan sulit dicari.
