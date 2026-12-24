---
title: Visualisasi Data
level: 2
summary: Memilih dan membuat grafik yang jelas dengan Matplotlib dan Seaborn.
---

# Dasar Matplotlib {#matplotlib 11}

Matplotlib adalah pustaka grafik dasar di Python. Pola yang paling mudah dikembangkan adalah membuat `fig` (kanvas) dan `ax` (area grafik), lalu menggambar di `ax`.

```python
import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("penjualan.csv", parse_dates=["tanggal"])
df["total"] = df["jumlah"] * df["harga"] / 1000   # juta rupiah
bulanan = df.groupby(df["tanggal"].dt.month)["total"].sum()

fig, ax = plt.subplots(figsize=(7, 4))
ax.plot(bulanan.index, bulanan, color="#4F46E5", linewidth=2, marker="o")
ax.set_title("Pendapatan naik tajam di Desember")
ax.set_xlabel("Bulan (2025)")
ax.set_ylabel("Pendapatan (juta rupiah)")
ax.set_xticks(range(1, 13))
ax.set_ylim(0)
plt.show()
```

![Grafik garis pendapatan per bulan tahun 2025, tertinggi di bulan Desember](/figures/garis-bulanan.png)

Perhatikan judulnya. "Pendapatan naik tajam di Desember" langsung menyampaikan temuan, sedangkan "Grafik pendapatan" tidak mengatakan apa-apa. Label sumbu dan satuannya juga selalu ditulis.

# Memilih jenis grafik {#jenis-grafik 9}

Mulai dari pertanyaannya, bukan dari grafiknya.

| Pertanyaan | Grafik |
| --- | --- |
| Bagaimana perubahannya dari waktu ke waktu? | Garis |
| Mana yang lebih besar? | Batang |
| Bagaimana sebarannya? | Histogram, box plot |
| Bagaimana hubungan dua angka? | Titik (scatter) |

Untuk membandingkan kategori, batang horizontal yang diurutkan paling mudah dibaca.

```python
import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("penjualan.csv")
df["total"] = df["jumlah"] * df["harga"] / 1000
kategori = df.groupby("kategori")["total"].sum().sort_values()

fig, ax = plt.subplots(figsize=(7, 3))
batang = ax.barh(kategori.index, kategori, color="#4F46E5", height=0.6)
ax.bar_label(batang, fmt="%.0f", padding=4)
ax.set_title("Elektronik menyumbang pendapatan terbesar (juta rupiah)")
ax.xaxis.set_visible(False)
ax.spines["bottom"].set_visible(False)
plt.show()
```

![Grafik batang horizontal pendapatan per kategori, dengan Elektronik paling besar](/figures/batang-kategori.png)

Diagram lingkaran sebaiknya dihindari kalau irisannya lebih dari tiga. Mata kita lebih teliti membandingkan panjang daripada sudut.

> **Hati-hati:** sumbu grafik batang harus mulai dari nol. Kalau dipotong, selisih kecil akan terlihat sangat besar.

# Grafik statistik dengan Seaborn {#seaborn 11}

Seaborn dibangun di atas Matplotlib dan memahami DataFrame. Sebutkan nama kolomnya, dan Seaborn mengurus sisanya.

```python
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

df = pd.read_csv("penjualan.csv")

fig, ax = plt.subplots(figsize=(7, 4))
sns.histplot(data=df, x="usia", bins=20, color="#4F46E5", ax=ax)
ax.set_title("Sebagian besar pembeli berusia 25 sampai 40 tahun")
ax.set_xlabel("Usia")
ax.set_ylabel("Jumlah transaksi")
plt.show()
```

![Histogram usia pembeli, berbentuk lonceng dengan puncak di sekitar 30 tahun](/figures/histogram-usia.png)

**Box plot** membandingkan sebaran beberapa kelompok. Garis di tengah kotak adalah median, kotaknya memuat 50% data, dan titik di luar garis adalah outlier.

```python
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

df = pd.read_csv("penjualan.csv")

fig, ax = plt.subplots(figsize=(7, 4))
sns.boxplot(data=df, x="harga", y="kategori", color="#A5B4FC", ax=ax)
ax.set_xscale("log")
ax.set_title("Harga elektronik jauh di atas kategori lain")
ax.set_xlabel("Harga (ribu rupiah, skala logaritmik)")
ax.set_ylabel("")
plt.show()
```

![Box plot harga per kategori pada skala logaritmik](/figures/boxplot-harga.png)

Skala logaritmik dipakai karena harganya merentang dari puluhan ribu sampai jutaan rupiah. Selalu sebutkan di label sumbu bila memakainya.

# Hubungan dan heatmap {#hubungan 10}

Scatter plot memperlihatkan hubungan dua angka. `regplot` menambahkan garis kecenderungannya.

```python
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

df = pd.read_csv("rumah.csv")

fig, ax = plt.subplots(figsize=(7, 4))
sns.regplot(
    data=df,
    x="luas_bangunan",
    y="harga_juta",
    ci=None,
    ax=ax,
    scatter_kws={"alpha": 0.4, "color": "#4F46E5"},
    line_kws={"color": "#0F172A"},
)
ax.set_title("Makin luas bangunannya, makin mahal rumahnya")
ax.set_xlabel("Luas bangunan (m²)")
ax.set_ylabel("Harga (juta rupiah)")
plt.show()
```

![Scatter plot luas bangunan dan harga rumah dengan garis tren yang naik](/figures/scatter-rumah.png)

`alpha` membuat titik tembus pandang, sehingga daerah yang padat terlihat lebih gelap.

Untuk melihat banyak korelasi sekaligus, pakai **heatmap**. Pilih palet dua arah, dengan warna netral di angka nol.

```python
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

korelasi = pd.read_csv("rumah.csv").corr()

fig, ax = plt.subplots(figsize=(7, 5))
sns.heatmap(korelasi, annot=True, fmt=".2f", cmap="RdBu_r", vmin=-1, vmax=1, ax=ax)
ax.set_title("Luas bangunan dan luas tanah saling berkaitan erat")
plt.show()
```

![Heatmap korelasi antar kolom data rumah](/figures/heatmap-korelasi.png)

# Latihan

Buat grafik yang menjawab pertanyaan: *apakah rating berbeda antar kategori?* Hitung rata-rata rating per kategori dari `penjualan.csv`, lalu tampilkan sebagai batang horizontal dengan label angka. Sumbunya harus mulai dari nol.

## Solusi

```python
import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("penjualan.csv")
rating = df.groupby("kategori")["rating"].mean().sort_values()

fig, ax = plt.subplots(figsize=(7, 3))
batang = ax.barh(rating.index, rating, color="#4F46E5", height=0.6)
ax.bar_label(batang, fmt="%.2f", padding=4)
ax.set_xlim(0, 5)
ax.set_title("Rating hampir sama di semua kategori")
ax.set_xlabel("Rata-rata rating (skala 1 sampai 5)")
plt.show()
```

![Grafik batang rata-rata rating per kategori, semuanya hampir sama](/figures/latihan-rating.png)

# Kuis

## Grafik apa yang paling cocok untuk melihat sebaran usia pelanggan?

- [ ] Garis
- [x] Histogram
- [ ] Lingkaran
- [ ] Batang per pelanggan

> Histogram membagi angka ke dalam rentang dan menghitung isinya, sehingga bentuk sebarannya terlihat.

## Mengapa sumbu grafik batang harus mulai dari nol?

- [ ] Karena Matplotlib mewajibkannya
- [x] Karena panjang batang mewakili nilainya
- [ ] Supaya grafiknya lebih tinggi
- [ ] Supaya warnanya terlihat

> Kalau sumbunya dipotong, perbandingan panjang batang tidak lagi sesuai dengan perbandingan nilainya.

## Apa arti garis di tengah kotak pada box plot?

- [ ] Rata-rata
- [x] Median
- [ ] Nilai terbesar
- [ ] Simpangan baku

> Garis itu median. Tepi kotaknya adalah kuartil pertama dan ketiga.

## Judul grafik mana yang paling membantu pembaca?

- [ ] Grafik Penjualan
- [ ] Data 2025
- [x] Penjualan Bandung turun sejak Juni
- [ ] Penjualan per Kota per Bulan Tahun 2025

> Judul yang baik menyampaikan temuannya, sehingga pembaca tahu apa yang harus dilihat.
