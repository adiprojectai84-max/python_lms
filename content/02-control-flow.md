---
title: Control Flow
level: 1
summary: Membuat program mengambil keputusan dan mengulang pekerjaan.
---

# Percabangan dengan if, elif, else {#percabangan 9}

`if` menjalankan kode hanya bila syaratnya benar. Python memakai **indentasi** (empat spasi) untuk menandai bagian mana yang termasuk di dalamnya, jadi kerapian bukan sekadar gaya.

```python
stok = 8

if stok == 0:
    print("Habis")
elif stok < 10:
    print("Menipis, segera pesan lagi")
else:
    print("Aman")
```

```output
Menipis, segera pesan lagi
```

Syarat diperiksa dari atas ke bawah, dan hanya cabang pertama yang cocok yang dijalankan. Tulis syarat paling sempit lebih dulu.

Gabungkan beberapa syarat dengan `and`, `or`, dan `not`. Python juga mengizinkan rentang ditulis seperti di matematika.

```python
usia = 25
member = True

if 17 <= usia <= 30 and member:
    print("Dapat promo anak muda")

diskon = 0.1 if member else 0
print(diskon)
```

```output
Dapat promo anak muda
0.1
```

Nilai kosong seperti `0`, `""`, `[]`, dan `None` dianggap salah. Karena itu `if data:` cukup untuk memeriksa apakah sebuah list ada isinya.

> **Hati-hati:** `=` memberi nilai, sedangkan `==` membandingkan. Untuk memeriksa `None`, tulis `if x is None`.

# Perulangan for {#for 11}

`for` mengerjakan hal yang sama untuk setiap isi dari sebuah urutan.

```python
penjualan = [120, 95, 143, 88]
total = 0

for nilai in penjualan:
    total += nilai

print("Total:", total)
```

```output
Total: 446
```

`range(n)` menghasilkan angka 0 sampai n - 1. Kalau butuh nomor urut dan nilainya sekaligus, pakai `enumerate`. Untuk berjalan di dua list bersamaan, pakai `zip`.

```python
kota = ["Jakarta", "Bandung", "Medan"]
jumlah = [198, 138, 90]

for nomor, nama in enumerate(kota, start=1):
    print(nomor, nama)

for nama, n in zip(kota, jumlah):
    print(f"{nama}: {n} pesanan")
```

```output
1 Jakarta
2 Bandung
3 Medan
Jakarta: 198 pesanan
Bandung: 138 pesanan
Medan: 90 pesanan
```

Untuk dictionary, `.items()` memberi kunci dan nilainya.

```python
stok = {"Kopi": 12, "Teh": 0, "Gula": 5}

for barang, sisa in stok.items():
    if sisa == 0:
        print(barang, "habis")
```

```output
Teh habis
```

# while, break, dan continue {#while 8}

`while` mengulang selama syaratnya benar. Pakai saat kamu belum tahu berapa kali pengulangan dibutuhkan.

```python
tabungan = 1_000_000
bulan = 0

while tabungan < 1_100_000:
    tabungan *= 1.01      # bunga 1% per bulan
    bulan += 1

print(f"Tercapai setelah {bulan} bulan: Rp{tabungan:,.0f}")
```

```output
Tercapai setelah 10 bulan: Rp1,104,622
```

`break` menghentikan perulangan, dan `continue` melompat ke putaran berikutnya.

```python
suhu = [27.1, None, 28.4, 99.9, 27.8]

for nilai in suhu:
    if nilai is None:
        continue          # lewati data kosong
    if nilai > 60:
        print("Sensor rusak, berhenti")
        break
    print(nilai)
```

```output
27.1
28.4
Sensor rusak, berhenti
```

> **Hati-hati:** kalau syarat `while` tidak pernah menjadi salah, program berputar selamanya. Di Colab, hentikan dengan tombol berhenti di samping sel.

# List comprehension {#comprehension 9}

Membuat list baru dari list lain sangat sering dilakukan, sehingga Python punya cara ringkasnya.

```python
harga = [25000, 18000, 32000]

# cara panjang
diskon = []
for h in harga:
    diskon.append(h * 0.9)

# cara ringkas, hasilnya sama
diskon = [h * 0.9 for h in harga]
print(diskon)
```

```output
[22500.0, 16200.0, 28800.0]
```

Tambahkan `if` di belakang untuk menyaring.

```python
nilai = [88, 45, 92, 67, 73]

lulus = [n for n in nilai if n >= 70]
print(lulus)
print(f"{len(lulus) / len(nilai):.0%} lulus")
```

```output
[88, 92, 73]
60% lulus
```

Bentuk yang sama berlaku untuk dictionary.

```python
produk = ["kopi", "teh", "gula"]
panjang = {nama: len(nama) for nama in produk}
print(panjang)
```

```output
{'kopi': 4, 'teh': 3, 'gula': 4}
```

Kalau isinya mulai sulit dibaca dalam satu baris, kembali ke `for` biasa. Kode yang jelas lebih berharga daripada kode yang pendek.

# Latihan

Dari daftar suhu berikut, hitung rata-rata suhu yang wajar saja, yaitu antara 20 dan 40 derajat. Abaikan nilai `None`.

`suhu = [27.5, None, 28.1, 85.0, 26.9, -5.0, 27.7]`

## Solusi

```python
suhu = [27.5, None, 28.1, 85.0, 26.9, -5.0, 27.7]

wajar = [s for s in suhu if s is not None and 20 <= s <= 40]
print(wajar)
print(round(sum(wajar) / len(wajar), 2))
```

```output
[27.5, 28.1, 26.9, 27.7]
27.55
```

# Kuis

## Apa yang dicetak kode ini: `for i in range(3): print(i)`?

- [ ] 1, 2, 3
- [x] 0, 1, 2
- [ ] 0, 1, 2, 3
- [ ] 3, 2, 1

> `range(3)` mulai dari 0 dan berhenti sebelum 3.

## Apa fungsi `continue` di dalam perulangan?

- [ ] Menghentikan perulangan
- [x] Melompat ke putaran berikutnya
- [ ] Mengulang putaran yang sama
- [ ] Tidak melakukan apa-apa

> `continue` melewati sisa kode di putaran itu. Untuk berhenti sama sekali, pakai `break`.

## Apa hasil `[x * 2 for x in [1, 2, 3] if x > 1]`?

- [ ] `[2, 4, 6]`
- [x] `[4, 6]`
- [ ] `[2, 3]`
- [ ] `[1, 4, 6]`

> Penyaringan dilakukan pada nilai asalnya, jadi hanya 2 dan 3 yang lolos, lalu dikali dua.

## Variabel `data = []`. Apakah kode di dalam `if data:` dijalankan?

- [ ] Ya, karena `data` sudah dibuat
- [x] Tidak, karena list kosong dianggap salah
- [ ] Muncul error
- [ ] Tergantung versi Python

> Nilai kosong seperti `[]`, `""`, `0`, dan `None` dianggap salah.
