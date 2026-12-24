---
title: Statistik untuk Analisis
level: 2
summary: Dari meringkas data sampai menguji apakah perbedaan itu nyata.
---

# Statistik deskriptif {#deskriptif 9}

**Statistik deskriptif** meringkas data yang kamu punya. Ada dua hal yang selalu perlu dilaporkan bersama: pusat data dan sebarannya.

```python
import pandas as pd

harga = pd.read_csv("rumah.csv")["harga_juta"]

print("rata-rata      :", harga.mean().round(1))
print("median         :", harga.median())
print("simpangan baku :", harga.std().round(1))
print("IQR            :", harga.quantile(0.75) - harga.quantile(0.25))
```

```output
rata-rata      : 884.2
median         : 852.5
simpangan baku : 352.2
IQR            : 478.0
```

**Simpangan baku** menunjukkan jarak khas data dari rata-ratanya. Dua toko bisa punya rata-rata sama tetapi sangat berbeda perilakunya:

```python
import numpy as np

stabil = np.array([98, 101, 100, 102, 99])
liar = np.array([20, 180, 100, 10, 190])

print(stabil.mean(), liar.mean())
print(stabil.std(ddof=1).round(1), liar.std(ddof=1).round(1))
```

```output
100.0 100.0
1.6 85.1
```

`ddof=1` dipakai saat data adalah sampel dari populasi yang lebih besar. Pandas memakainya secara bawaan, sedangkan NumPy tidak.

# Sampel, populasi, dan interval kepercayaan {#interval-kepercayaan 12}

Kita jarang punya data semua orang. **Statistik inferensial** memakai sampel untuk memperkirakan populasi, sekaligus menyatakan seberapa yakin kita.

Setiap sampel memberi rata-rata yang sedikit berbeda. Makin besar sampelnya, makin kecil perbedaannya.

```python
import numpy as np

rng = np.random.default_rng(0)
populasi = rng.exponential(scale=500, size=100_000)  # sebarannya miring

for n in [10, 100, 1000]:
    rata = [rng.choice(populasi, n).mean() for _ in range(2000)]
    bawah, atas = np.percentile(rata, [2.5, 97.5])
    print(f"n={n:<5} rata-rata berkisar {bawah:.0f} sampai {atas:.0f}")
```

```output
n=10    rata-rata berkisar 247 sampai 849
n=100   rata-rata berkisar 404 sampai 603
n=1000  rata-rata berkisar 470 sampai 530
```

**Interval kepercayaan 95%** memberi rentang yang masuk akal untuk rata-rata populasi.

```python
import pandas as pd
from scipy import stats

rating = pd.read_csv("penjualan.csv")["rating"]

rata = rating.mean()
galat = stats.sem(rating)
bawah, atas = stats.t.interval(0.95, len(rating) - 1, loc=rata, scale=galat)
print(f"rata-rata {rata:.2f}, interval 95%: {bawah:.2f} sampai {atas:.2f}")
```

```output
rata-rata 3.94, interval 95%: 3.85 sampai 4.02
```

Artinya, kalau pengambilan sampel diulang berkali-kali dengan cara yang sama, sekitar 95% interval yang dihasilkan akan memuat rata-rata sebenarnya. Laporkan intervalnya, bukan hanya satu angka.

# Uji hipotesis {#uji-hipotesis 13}

Apakah pelanggan yang berhenti memang lebih sering mengeluh, atau hanya kebetulan? Kita memakai [pelanggan.csv](/data/pelanggan.csv), berisi 1.000 pelanggan layanan internet fiktif.

Langkahnya:

1. **Hipotesis nol (H0)**: tidak ada perbedaan antara kedua kelompok.
2. Hitung **p-value**: seberapa mungkin perbedaan sebesar ini, atau lebih, muncul kalau H0 benar.
3. Kalau p-value lebih kecil dari batas yang ditentukan di awal (biasanya 0,05), tolak H0.

```python
import pandas as pd
from scipy import stats

df = pd.read_csv("pelanggan.csv")
berhenti = df.loc[df["berhenti"] == 1, "keluhan"]
bertahan = df.loc[df["berhenti"] == 0, "keluhan"]

print("rata-rata keluhan:", berhenti.mean().round(2), "dan", bertahan.mean().round(2))
hasil = stats.ttest_ind(berhenti, bertahan, equal_var=False)
print("p-value di bawah 0.05:", hasil.pvalue < 0.05)
```

```output
rata-rata keluhan: 1.93 dan 0.95
p-value di bawah 0.05: True
```

Perbedaannya nyata secara statistik. Sekarang bandingkan dengan usia mereka:

```python
import pandas as pd
from scipy import stats

df = pd.read_csv("pelanggan.csv")
berhenti = df.loc[df["berhenti"] == 1, "usia"]
bertahan = df.loc[df["berhenti"] == 0, "usia"]

print("rata-rata usia:", berhenti.mean().round(1), "dan", bertahan.mean().round(1))
print("p-value:", stats.ttest_ind(berhenti, bertahan, equal_var=False).pvalue.round(3))
```

```output
rata-rata usia: 37.4 dan 37.5
p-value: 0.952
```

> **Hati-hati:** p-value bukan peluang bahwa H0 benar. P-value besar juga tidak membuktikan bahwa kedua kelompok sama, hanya bahwa buktinya belum cukup. Selain itu, signifikan tidak berarti penting: dengan data yang sangat banyak, selisih kecil yang tidak berarti pun bisa signifikan.

# A/B testing dan uji chi-square {#ab-testing 11}

Toko menguji dua desain tombol. Desain A dilihat 2.000 orang dan 160 membeli. Desain B dilihat 2.000 orang dan 208 membeli. Apakah B memang lebih baik?

Karena datanya berupa kategori (beli atau tidak), pakai **uji chi-square**.

```python
import numpy as np
from scipy import stats

#                beli  tidak
tabel = np.array([[160, 1840],    # desain A
                  [208, 1792]])   # desain B

konversi = tabel[:, 0] / tabel.sum(axis=1)
hasil = stats.chi2_contingency(tabel)

print("konversi:", konversi)
print("p-value :", round(hasil.pvalue, 4))
```

```output
konversi: [0.08  0.104]
p-value : 0.0101
```

Konversinya naik dari 8% ke 10,4%, dan p-value-nya di bawah 0,05. Bukti ini cukup kuat untuk memilih B.

Aturan agar A/B test bisa dipercaya:

- Tentukan jumlah pengunjung **sebelum** mulai, dan jangan berhenti begitu p-value turun di bawah 0,05.
- Bagi pengunjung secara acak, dan jalankan kedua desain pada waktu yang sama.
- Ubah satu hal saja. Kalau warna dan tulisannya diubah bersamaan, kamu tidak tahu mana yang berpengaruh.

# Latihan

Dari `pelanggan.csv`, uji apakah jenis `paket` berhubungan dengan keputusan berhenti. Buat tabel silang dengan `pd.crosstab`, tampilkan persentase berhenti setiap paket, lalu lakukan uji chi-square.

## Solusi

```python
import pandas as pd
from scipy import stats

df = pd.read_csv("pelanggan.csv")

print((df.groupby("paket")["berhenti"].mean() * 100).round(1))
tabel = pd.crosstab(df["paket"], df["berhenti"])
print("p-value:", round(stats.chi2_contingency(tabel).pvalue, 4))
```

```output
paket
Basic      14.4
Premium    21.3
Standar    20.7
Name: berhenti, dtype: float64
p-value: 0.0296
```

# Kuis

## Dua kelompok punya rata-rata sama, tetapi simpangan bakunya berbeda jauh. Apa artinya?

- [ ] Kedua kelompok identik
- [x] Data di salah satu kelompok jauh lebih menyebar
- [ ] Salah satu datanya keliru
- [ ] Jumlah datanya berbeda

> Simpangan baku mengukur seberapa jauh data menyebar dari rata-ratanya.

## Apa arti p-value 0,03?

- [ ] Peluang H0 benar adalah 3%
- [x] Kalau H0 benar, peluang mendapat perbedaan sebesar ini atau lebih adalah 3%
- [ ] Perbedaannya sebesar 3%
- [ ] Hasilnya 97% pasti benar

> P-value dihitung dengan menganggap H0 benar, jadi bukan peluang H0 itu sendiri.

## Apa yang terjadi pada interval kepercayaan bila sampelnya diperbesar?

- [ ] Makin lebar
- [x] Makin sempit
- [ ] Tidak berubah
- [ ] Selalu memuat nol

> Lebih banyak data berarti perkiraan yang lebih teliti, sehingga rentangnya menyempit.

## Uji mana yang cocok untuk membandingkan persentase pembeli pada dua desain halaman?

- [ ] Korelasi
- [x] Chi-square
- [ ] Rata-rata bergerak
- [ ] Regresi linear

> Datanya kategori (beli atau tidak), sehingga yang dibandingkan adalah tabel jumlah.

## Mengapa A/B test tidak boleh dihentikan begitu p-value di bawah 0,05?

- [ ] Karena hasilnya selalu berubah menjadi 0
- [x] Karena memeriksa berkali-kali memperbesar peluang salah menyimpulkan
- [ ] Karena p-value harus tepat 0,05
- [ ] Karena pengunjungnya bosan

> Setiap kali mengintip, ada peluang kebetulan melewati batas. Tentukan ukuran sampelnya sejak awal.
