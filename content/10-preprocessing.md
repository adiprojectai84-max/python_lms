---
title: Preprocessing
level: 3
summary: Menyiapkan data supaya bisa dipelajari model tanpa bocor.
---

# Cara kerja machine learning {#cara-kerja 9}

Dalam pemrograman biasa, kamu menulis aturannya. Dalam **machine learning**, kamu memberi contoh, dan model mencari aturannya sendiri.

- **Supervised learning** belajar dari contoh yang sudah ada jawabannya. Kalau jawabannya angka, namanya **regresi**. Kalau kategori, namanya **klasifikasi**.
- **Unsupervised learning** mencari pola tanpa jawaban, misalnya mengelompokkan pelanggan yang mirip.

Dua istilah yang akan terus muncul: **fitur** (`X`), yaitu kolom yang dipakai untuk menebak, dan **target** (`y`), yaitu kolom yang ditebak.

```python
import pandas as pd

df = pd.read_csv("pelanggan.csv")

X = df.drop(columns="berhenti")
y = df["berhenti"]

print(X.head(3))
print(y.value_counts())
```

```output
   usia  lama_bulan    paket  tagihan_ribu  keluhan
0    28          10  Standar           270        2
1    18          20    Basic           161        2
2    41          17  Premium           483        0
berhenti
0    820
1    180
Name: count, dtype: int64
```

Semua model Scikit-learn dipakai dengan pola yang sama: `fit` untuk belajar, `predict` untuk menebak, dan `score` untuk menilai.

# Memisahkan data latih dan data uji {#train-test-split 10}

Kalau siswa diuji dengan soal yang sudah pernah dibahas, nilainya tidak membuktikan apa-apa. Model juga begitu. Sisihkan sebagian data yang tidak pernah dilihat saat belajar.

```python
import pandas as pd
from sklearn.model_selection import train_test_split

df = pd.read_csv("pelanggan.csv")
X, y = df.drop(columns="berhenti"), df["berhenti"]

X_latih, X_uji, y_latih, y_uji = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

print(len(X_latih), len(X_uji))
print(y_latih.mean().round(3), y_uji.mean().round(3))
```

```output
800 200
0.18 0.18
```

- `test_size=0.2` menyisihkan 20% data untuk ujian.
- `random_state` membuat pembagiannya sama setiap kali dijalankan.
- `stratify=y` menjaga persentase setiap kelas tetap sama di kedua bagian. Penting bila salah satu kelasnya sedikit.

> **Hati-hati:** untuk data yang berurutan menurut waktu, jangan dibagi secara acak. Latih dengan masa lalu dan uji dengan masa setelahnya. Kalau tidak, model ikut belajar dari masa depan.

# Scaling dan encoding {#scaling-encoding 11}

Banyak model membandingkan jarak atau besar angka. Tagihan 480 akan mengalahkan keluhan 3 hanya karena satuannya berbeda. **Scaling** menyamakan skalanya.

```python
import pandas as pd
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("pelanggan.csv")[["tagihan_ribu", "keluhan"]]
skala = StandardScaler().fit_transform(df)

print(df.head(3).to_numpy())
print(skala[:3].round(2))
print("rata-rata baru:", abs(skala.mean(axis=0)).round(2))
```

```output
[[270   2]
 [161   2]
 [483   0]]
[[-0.11  0.82]
 [-1.04  0.82]
 [ 1.7  -1.07]]
rata-rata baru: [0. 0.]
```

Model hanya mengerti angka, jadi kategori perlu diubah. **One-hot encoding** membuat satu kolom 0 atau 1 untuk setiap kategori.

```python
import pandas as pd
from sklearn.preprocessing import OneHotEncoder

paket = pd.read_csv("pelanggan.csv")[["paket"]]
encoder = OneHotEncoder(handle_unknown="ignore", sparse_output=False)

print(encoder.fit_transform(paket)[:3])
print(encoder.get_feature_names_out())
```

```output
[[0. 0. 1.]
 [1. 0. 0.]
 [0. 1. 0.]]
['paket_Basic' 'paket_Premium' 'paket_Standar']
```

Jangan mengganti kategori dengan 1, 2, 3 kalau tidak ada urutannya. Model akan mengira kota nomor 3 lebih besar daripada kota nomor 1.

| Model | Butuh scaling? |
| --- | --- |
| Regresi logistik, KNN, K-Means, SVM | Ya |
| Decision tree, random forest | Tidak |

# Menyatukan semuanya dengan Pipeline {#pipeline 12}

**Kebocoran data** (*data leakage*) terjadi saat informasi dari data uji ikut dipakai ketika belajar. Contoh yang paling sering: menghitung rata-rata untuk scaling dari *seluruh* data, sebelum dibagi. Nilainya jadi terlihat bagus, lalu mengecewakan saat dipakai.

**Pipeline** mencegahnya. Semua langkah hanya belajar dari data latih, lalu diterapkan dengan cara yang sama ke data uji.

```python
import pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

df = pd.read_csv("pelanggan.csv")
X, y = df.drop(columns="berhenti"), df["berhenti"]
X_latih, X_uji, y_latih, y_uji = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

siapkan = make_column_transformer(
    (StandardScaler(), ["usia", "lama_bulan", "tagihan_ribu", "keluhan"]),
    (OneHotEncoder(handle_unknown="ignore"), ["paket"]),
)
model = make_pipeline(siapkan, LogisticRegression())

model.fit(X_latih, y_latih)
print("akurasi:", round(model.score(X_uji, y_uji), 3))
```

```output
akurasi: 0.845
```

Pipeline juga memudahkan pemakaian. Data baru cukup dimasukkan dalam bentuk aslinya.

```python
baru = pd.DataFrame(
    {
        "usia": [30],
        "lama_bulan": [2],
        "paket": ["Premium"],
        "tagihan_ribu": [500],
        "keluhan": [4],
    }
)
print(f"peluang berhenti: {model.predict_proba(baru)[0, 1]:.0%}")
```

```output
peluang berhenti: 96%
```

# Latihan

Tunjukkan bahwa `StandardScaler` harus belajar dari data latih saja. Bagi kolom `harga_juta` dari `rumah.csv` (80:20, `random_state=0`), lalu bandingkan rata-rata yang dipelajari scaler dari data latih dengan rata-rata dari seluruh data.

## Solusi

```python
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

data = pd.read_csv("rumah.csv")[["harga_juta"]]
latih, uji = train_test_split(data, test_size=0.2, random_state=0)

benar = StandardScaler().fit(latih)
bocor = StandardScaler().fit(data)

print("belajar dari data latih:", benar.mean_.round(1))
print("belajar dari semua data:", bocor.mean_.round(1))
```

```output
belajar dari data latih: [880.8]
belajar dari semua data: [884.2]
```

Angkanya berbeda karena yang kedua sudah "mengintip" data uji.

# Kuis

## Memprediksi harga rumah termasuk jenis masalah apa?

- [x] Regresi
- [ ] Klasifikasi
- [ ] Clustering
- [ ] Encoding

> Targetnya berupa angka, sehingga termasuk regresi.

## Mengapa data uji harus dipisahkan?

- [ ] Supaya proses belajarnya lebih cepat
- [x] Supaya kita tahu kemampuan model pada data yang belum pernah dilihat
- [ ] Karena Scikit-learn mewajibkannya
- [ ] Supaya jumlah datanya seimbang

> Nilai pada data latih bisa tinggi hanya karena model menghafal.

## Manakah yang termasuk kebocoran data?

- [ ] Memakai `random_state`
- [x] Melakukan scaling pada seluruh data sebelum dibagi
- [ ] Memakai `stratify`
- [ ] Menyimpan 20% data untuk ujian

> Rata-rata dan simpangan baku dari data uji ikut terpakai saat model belajar.

## Mengapa kolom kota sebaiknya diubah dengan one-hot encoding, bukan angka 1, 2, 3?

- [ ] Supaya memori lebih hemat
- [x] Karena angka memberi kesan ada urutan yang sebenarnya tidak ada
- [ ] Karena model tidak menerima angka
- [ ] Supaya kolomnya lebih sedikit

> Dengan 1, 2, 3, model menganggap kota 3 lebih besar daripada kota 1.
