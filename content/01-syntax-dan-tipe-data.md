---
title: Syntax & Tipe Data
level: 1
summary: Variabel, angka, teks, dan empat struktur data yang dipakai setiap hari.
---

# Menulis kode Python pertama {#kode-pertama 8}

Python dipakai di dunia data karena mudah dibaca dan punya pustaka yang lengkap. Kamu tidak perlu memasang apa pun untuk memulai. Buka [Google Colab](https://colab.research.google.com), buat notebook baru, lalu salin contoh di bawah dengan tombol **Salin** dan jalankan dengan `Shift + Enter`.

`print()` menampilkan nilai ke layar. Tulisan setelah tanda `#` adalah komentar, yang diabaikan Python.

```python
# Program pertamaku
print("Halo, data!")
print(7 + 3)
print("Total:", 150000 * 2)
```

```output
Halo, data!
10
Total: 300000
```

**Variabel** menyimpan nilai dengan sebuah nama. Python tidak meminta kamu menyebutkan jenis datanya.

```python
nama_toko = "Kopi Senja"
harga = 25000
jumlah = 3
total = harga * jumlah

print(nama_toko, total)
```

```output
Kopi Senja 75000
```

Aturan nama variabel:

- Pakai huruf, angka, dan garis bawah. Tidak boleh diawali angka.
- Huruf besar dan kecil dibedakan: `Harga` dan `harga` adalah dua variabel berbeda.
- Pilih nama yang menjelaskan isinya. `total_harga` lebih baik daripada `x`.

# Angka, teks, dan boolean {#tipe-data 10}

Setiap nilai punya **tipe data**, dan tipe menentukan apa yang bisa dilakukan dengannya. Cek dengan `type()`.

```python
print(type(42))        # bilangan bulat
print(type(3.14))      # bilangan desimal
print(type("teks"))    # teks
print(type(True))      # benar atau salah
```

```output
<class 'int'>
<class 'float'>
<class 'str'>
<class 'bool'>
```

Python punya beberapa operator pembagian yang perlu dibedakan.

```python
print(7 / 2)    # pembagian biasa, selalu desimal
print(7 // 2)   # hasil bagi, dibulatkan ke bawah
print(7 % 2)    # sisa bagi
print(2 ** 10)  # pangkat
```

```output
3.5
3
1
1024
```

Data dari berkas atau formulir sering datang sebagai teks. Ubah dulu sebelum dihitung.

```python
umur = "28"
print(int(umur) + 1)
print(float("3.5") * 2)
print(str(2025) + " adalah tahun")
```

```output
29
7.0
2025 adalah tahun
```

Kalau lupa mengubahnya, Python menolak daripada menebak:

```python error
print("28" + 1)
```

```output
TypeError: can only concatenate str (not "int") to str
```

Hati-hati juga dengan bilangan desimal. Komputer menyimpannya dalam bentuk biner, jadi ada selisih yang sangat kecil.

```python
print(0.1 + 0.2)
print(round(0.1 + 0.2, 2))
```

```output
0.30000000000000004
0.3
```

# Mengolah teks {#string 10}

Teks disebut **string**. Cara paling nyaman menyisipkan nilai ke dalamnya adalah **f-string**: tulis `f` di depan tanda kutip, lalu nilainya di dalam kurung kurawal.

```python
kota = "Bandung"
penjualan = 1250000
pertumbuhan = 0.187

print(f"Penjualan {kota}: Rp{penjualan:,}")
print(f"Tumbuh {pertumbuhan:.1%} dari bulan lalu")
```

```output
Penjualan Bandung: Rp1,250,000
Tumbuh 18.7% dari bulan lalu
```

Bagian setelah titik dua mengatur tampilan: `:,` memberi pemisah ribuan, `:.1%` mengubah ke persen dengan satu angka desimal.

String punya banyak metode untuk merapikan data.

```python
mentah = "  SITI rahmawati "

print(mentah.strip().title())
print("budi@example.com".split("@"))
print("2025-03-14".replace("-", "/"))
print("kopi" in "kopi susu")
```

```output
Siti Rahmawati
['budi', 'example.com']
2025/03/14
True
```

Ambil sebagian teks dengan **indeks**. Python menghitung dari nol, dan batas akhir tidak ikut terambil.

```python
kode = "INV-2025-0042"

print(kode[0])      # karakter pertama
print(kode[4:8])    # indeks 4 sampai 7
print(kode[-4:])    # empat karakter terakhir
```

```output
I
2025
0042
```

# List, tuple, dictionary, dan set {#struktur-data 14}

Data jarang datang satu per satu. Python punya empat wadah bawaan, dan masing-masing cocok untuk keperluan berbeda.

**List** menyimpan urutan yang bisa diubah.

```python
harga = [25000, 18000, 32000]
harga.append(21000)

print(harga)
print(len(harga), sum(harga), max(harga))
print(sorted(harga))
```

```output
[25000, 18000, 32000, 21000]
4 96000 32000
[18000, 21000, 25000, 32000]
```

**Dictionary** memasangkan kunci dengan nilai. Satu baris data biasanya cocok ditulis seperti ini.

```python
produk = {"nama": "Kopi Gayo", "harga": 95000, "stok": 12}

print(produk["nama"])
produk["stok"] = 10
print(produk.get("diskon", 0))   # 0 bila kuncinya tidak ada
print(list(produk.keys()))
```

```output
Kopi Gayo
0
['nama', 'harga', 'stok']
```

**Tuple** seperti list yang tidak bisa diubah, cocok untuk pasangan tetap seperti koordinat. **Set** hanya menyimpan nilai unik.

```python
lokasi = (-6.914, 107.609)
lintang, bujur = lokasi
print(lintang)

kota = ["Bandung", "Jakarta", "Bandung", "Medan"]
print(len(set(kota)))
```

```output
-6.914
3
```

| Wadah | Contoh | Bisa diubah | Pakai saat |
| --- | --- | --- | --- |
| list | `[1, 2]` | ya | urutannya penting |
| dict | `{"a": 1}` | ya | mencari berdasarkan nama |
| tuple | `(1, 2)` | tidak | nilainya tetap |
| set | `{1, 2}` | ya | hanya butuh nilai unik |

> **Hati-hati:** `b = a` tidak menyalin list. Keduanya menunjuk ke list yang sama, sehingga mengubah `b` juga mengubah `a`. Untuk menyalin, tulis `b = a.copy()`.

# Latihan

Kamu punya data satu transaksi dalam dictionary berikut. Cetak struk satu baris dengan format `Kopi Gayo x 3 = Rp285,000`.

`transaksi = {"produk": "  kopi gayo ", "harga": "95000", "jumlah": 3}`

Perhatikan bahwa nama produknya belum rapi, dan harganya masih berupa teks.

## Solusi

```python
transaksi = {"produk": "  kopi gayo ", "harga": "95000", "jumlah": 3}

nama = transaksi["produk"].strip().title()
total = int(transaksi["harga"]) * transaksi["jumlah"]
print(f"{nama} x {transaksi['jumlah']} = Rp{total:,}")
```

```output
Kopi Gayo x 3 = Rp285,000
```

# Kuis

## Apa hasil dari `7 // 2`?

- [ ] 3.5
- [x] 3
- [ ] 1
- [ ] 4

> Operator `//` memberi hasil bagi yang dibulatkan ke bawah. Untuk sisa baginya, pakai `%`.

## Apa yang terjadi bila menjalankan `"5" + 2`?

- [ ] Hasilnya 7
- [ ] Hasilnya "52"
- [x] Muncul TypeError
- [ ] Hasilnya None

> Python tidak mencampur teks dan angka secara otomatis. Ubah dulu dengan `int("5")`.

## Jika `kode = "DATA2025"`, apa hasil `kode[-4:]`?

- [ ] "DATA"
- [x] "2025"
- [ ] "5202"
- [ ] "A202"

> Indeks negatif dihitung dari belakang, jadi `[-4:]` mengambil empat karakter terakhir.

## Struktur data mana yang paling cocok untuk mencari harga berdasarkan nama produk?

- [ ] list
- [ ] tuple
- [x] dictionary
- [ ] set

> Dictionary memasangkan kunci dengan nilai, jadi `harga["Kopi Gayo"]` langsung memberi jawabannya.

## `a = [1, 2]`, lalu `b = a`, lalu `b.append(3)`. Apa isi `a`?

- [ ] `[1, 2]`
- [x] `[1, 2, 3]`
- [ ] `[3]`
- [ ] Muncul error

> `b = a` tidak menyalin isinya. Dua nama itu menunjuk ke list yang sama.
