---
title: Clustering
level: 3
summary: Menemukan kelompok alami dalam data tanpa label.
---

# K-Means {#k-means 11}

Sejauh ini, setiap data punya jawaban. Dalam **unsupervised learning** tidak ada. Contohnya, kita ingin mengelompokkan pengunjung toko tanpa tahu lebih dulu ada kelompok apa saja.

**K-Means** bekerja berulang-ulang: letakkan k titik pusat, masukkan setiap data ke pusat terdekat, lalu geser pusat ke tengah kelompoknya. Ulangi sampai tidak ada yang berubah.

Dataset [pengunjung.csv](/data/pengunjung.csv) berisi jumlah kunjungan dan total belanja 280 orang.

```python
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("pengunjung.csv")
model = make_pipeline(
    StandardScaler(), KMeans(n_clusters=4, n_init=10, random_state=42)
)
df["kelompok"] = model.fit_predict(df)

print(df["kelompok"].value_counts().sort_index())
```

```output
kelompok
0    81
1    91
2    59
3    49
Name: count, dtype: int64
```

Scaling wajib dilakukan. K-Means mengukur jarak, dan tanpa scaling, belanja yang mencapai ribuan akan menenggelamkan jumlah kunjungan yang hanya belasan.

# Menentukan jumlah kelompok {#memilih-k 11}

Kamu harus menentukan k sendiri. Dua alat bantunya:

- **Metode siku** (*elbow*): lihat **inertia**, yaitu total jarak data ke pusatnya. Nilainya selalu turun, jadi cari titik saat penurunannya mulai melandai.
- **Silhouette score**: seberapa rapat setiap kelompok dan seberapa jauh dari yang lain. Makin dekat ke 1, makin baik.

```python
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

X = StandardScaler().fit_transform(pd.read_csv("pengunjung.csv"))

for k in range(2, 8):
    model = KMeans(n_clusters=k, n_init=10, random_state=42).fit(X)
    skor = silhouette_score(X, model.labels_)
    print(f"k={k}  inertia={model.inertia_:6.1f}  silhouette={skor:.3f}")
```

```output
k=2  inertia= 292.1  silhouette=0.509
k=3  inertia= 148.0  silhouette=0.614
k=4  inertia=  38.9  silhouette=0.756
k=5  inertia=  31.9  silhouette=0.690
k=6  inertia=  25.6  silhouette=0.649
k=7  inertia=  22.1  silhouette=0.657
```

Keduanya sepakat pada k = 4. Di data nyata, jawabannya jarang sejelas ini. Kalau dua nilai k sama baiknya, pilih yang kelompoknya bisa dijelaskan dan ditindaklanjuti.

# Memberi arti pada kelompok {#arti-kelompok 10}

Algoritma hanya memberi nomor. Tugasmu memberi arti, dengan melihat rata-rata setiap kelompok.

```python
import matplotlib.pyplot as plt
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("pengunjung.csv")
X = StandardScaler().fit_transform(df)
df["kelompok"] = KMeans(n_clusters=4, n_init=10, random_state=42).fit_predict(X)

profil = df.groupby("kelompok").mean().round(1)
profil["orang"] = df["kelompok"].value_counts()


def beri_nama(baris):
    sering = "Sering" if baris["kunjungan_per_bulan"] > 9 else "Jarang"
    besar = "belanja besar" if baris["belanja_ribu"] > 1000 else "belanja kecil"
    return f"{sering}, {besar}"


profil["nama"] = profil.apply(beri_nama, axis=1)
print(profil)

fig, ax = plt.subplots(figsize=(7, 4.5))
gaya = zip(["#4F46E5", "#0D9488", "#D97706", "#BE185D"], ["o", "s", "^", "D"])
for (nomor, isi), (warna, bentuk) in zip(df.groupby("kelompok"), gaya):
    ax.scatter(
        isi["kunjungan_per_bulan"],
        isi["belanja_ribu"],
        color=warna,
        marker=bentuk,
        alpha=0.6,
        label=profil.loc[nomor, "nama"],
    )
ax.set_title("Empat kelompok pengunjung toko")
ax.set_xlabel("Kunjungan per bulan")
ax.set_ylabel("Belanja per bulan (ribu rupiah)")
ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.16), ncols=2, frameon=False)
plt.show()
```

```output
          kunjungan_per_bulan  belanja_ribu  orang                   nama
kelompok
0                        14.3         448.0     81  Sering, belanja kecil
1                         3.1         246.1     91  Jarang, belanja kecil
2                         3.9        1507.3     59  Jarang, belanja besar
3                        15.9        1698.2     49  Sering, belanja besar
```

![Empat kelompok pengunjung menurut frekuensi kunjungan dan jumlah belanja](/figures/cluster-pengunjung.png)

Sekarang kelompoknya bisa ditindaklanjuti. Yang jarang datang tetapi belanjanya besar, misalnya, cocok diundang kembali dengan penawaran khusus.

> **Hati-hati:** K-Means selalu menghasilkan k kelompok, bahkan dari data acak. Adanya hasil tidak membuktikan bahwa kelompoknya memang ada.

# Meringkas banyak kolom dengan PCA {#pca 10}

Data dengan banyak kolom sulit digambar. **PCA** (*Principal Component Analysis*) membuat kolom baru yang merangkum sebanyak mungkin keragaman data.

```python
import pandas as pd
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

X = pd.read_csv("rumah.csv").drop(columns="harga_juta")
pca = PCA().fit(StandardScaler().fit_transform(X))

print("porsi setiap komponen:", pca.explained_variance_ratio_.round(2))
print("kumulatif            :", pca.explained_variance_ratio_.cumsum().round(2))
print(pd.Series(pca.components_[0], index=X.columns).round(2))
```

```output
porsi setiap komponen: [0.51 0.21 0.19 0.07 0.02]
kumulatif            : [0.51 0.72 0.91 0.98 1.  ]
luas_bangunan     0.60
luas_tanah        0.57
kamar             0.55
usia_bangunan     0.07
jarak_pusat_km    0.03
dtype: float64
```

Lima kolom bisa diringkas menjadi tiga komponen dengan sekitar 91% keragaman tetap terjaga. Komponen pertama pada dasarnya adalah "ukuran rumah", karena bobot terbesarnya ada di luas bangunan, luas tanah, dan kamar.

PCA berguna untuk menggambar data dan mempercepat model. Kekurangannya, komponen hasil PCA lebih sulit dijelaskan daripada kolom aslinya.

# Latihan

Kelompokkan pelanggan di `pelanggan.csv` memakai `lama_bulan` dan `keluhan` dengan K-Means (k = 3, `random_state=42`). Setelah itu, bandingkan persentase yang berhenti di setiap kelompok. Kelompok mana yang paling berisiko?

## Solusi

```python
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("pelanggan.csv")
X = StandardScaler().fit_transform(df[["lama_bulan", "keluhan"]])
df["kelompok"] = KMeans(n_clusters=3, n_init=10, random_state=42).fit_predict(X)

print(df.groupby("kelompok")[["lama_bulan", "keluhan", "berhenti"]].mean().round(2))
```

```output
          lama_bulan  keluhan  berhenti
kelompok
0              18.57     2.53      0.44
1              16.63     0.54      0.13
2              50.64     1.11      0.01
```

Kolom `berhenti` tidak dipakai saat membuat kelompok, tetapi risikonya terlihat sangat berbeda. Pelanggan yang belum lama bergabung dan sering mengeluh paling berisiko, sedangkan pelanggan lama hampir tidak ada yang berhenti.

# Kuis

## Apa yang membedakan clustering dari klasifikasi?

- [ ] Clustering hanya untuk gambar
- [x] Clustering tidak memakai jawaban saat belajar
- [ ] Clustering selalu lebih akurat
- [ ] Klasifikasi tidak butuh data

> Klasifikasi belajar dari data berlabel, sedangkan clustering mencari kelompoknya sendiri.

## Mengapa scaling penting sebelum K-Means?

- [ ] Supaya datanya menjadi positif
- [x] Supaya kolom dengan angka besar tidak mendominasi jarak
- [ ] Supaya jumlah kelompoknya otomatis
- [ ] Supaya data kosong terisi

> K-Means mengukur jarak, sehingga satuan setiap kolom sangat berpengaruh.

## Inertia selalu turun saat k ditambah. Bagaimana memilih k dengan metode siku?

- [ ] Pilih k terbesar
- [ ] Pilih k saat inertia nol
- [x] Pilih k saat penurunannya mulai melandai
- [ ] Pilih k = 2

> Setelah titik itu, tambahan kelompok hanya memberi sedikit perbaikan.

## Apa kegunaan utama PCA?

- [ ] Memberi label pada data
- [x] Meringkas banyak kolom menjadi lebih sedikit
- [ ] Mengisi data kosong
- [ ] Menghapus outlier

> PCA mempertahankan sebanyak mungkin keragaman data dengan lebih sedikit kolom.
