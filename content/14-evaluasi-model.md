---
title: Evaluasi Model
level: 3
summary: Menilai model dengan jujur, menyetelnya, dan memilih batas keputusan.
---

# Cross-validation {#cross-validation 11}

Satu kali pembagian data bisa kebetulan mudah atau kebetulan sulit. Lihat bagaimana skornya berubah hanya karena `random_state` yang berbeda:

```python
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import recall_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("pelanggan.csv")
X, y = df[["usia", "lama_bulan", "tagihan_ribu", "keluhan"]], df["berhenti"]
model = make_pipeline(StandardScaler(), LogisticRegression())

for acak in range(5):
    X_latih, X_uji, y_latih, y_uji = train_test_split(
        X, y, test_size=0.2, random_state=acak, stratify=y
    )
    print(
        acak,
        "recall:",
        round(recall_score(y_uji, model.fit(X_latih, y_latih).predict(X_uji)), 2),
    )
```

```output
0 recall: 0.36
1 recall: 0.39
2 recall: 0.28
3 recall: 0.33
4 recall: 0.5
```

**Cross-validation** membagi data menjadi beberapa bagian. Setiap bagian bergiliran menjadi data uji, lalu skornya dirata-ratakan.

```python
from sklearn.model_selection import cross_val_score

skor = cross_val_score(model, X, y, cv=5, scoring="roc_auc")
print(skor.round(3))
print(f"rata-rata {skor.mean():.3f}, simpangan baku {skor.std():.3f}")
```

```output
[0.788 0.855 0.824 0.864 0.872]
rata-rata 0.841, simpangan baku 0.031
```

Laporkan rata-rata bersama simpangan bakunya. Kalau dua model berselisih lebih kecil daripada simpangan baku itu, anggap keduanya setara dan pilih yang lebih sederhana.

# Overfitting dan underfitting {#overfitting 10}

- **Underfitting**: model terlalu sederhana. Skor latih dan uji sama-sama rendah.
- **Overfitting**: model terlalu rumit. Skor latih tinggi, tetapi skor uji jauh di bawahnya.

`validation_curve` memperlihatkan keduanya saat kerumitan model diubah.

```python
import matplotlib.pyplot as plt
import pandas as pd
from sklearn.model_selection import validation_curve
from sklearn.tree import DecisionTreeClassifier

df = pd.read_csv("pelanggan.csv")
X, y = df[["usia", "lama_bulan", "tagihan_ribu", "keluhan"]], df["berhenti"]
dalam = [1, 2, 3, 4, 5, 6, 8, 10, 14]

latih, uji = validation_curve(
    DecisionTreeClassifier(random_state=42),
    X,
    y,
    param_name="max_depth",
    param_range=dalam,
    cv=5,
    scoring="roc_auc",
)
print(
    pd.DataFrame(
        {"kedalaman": dalam, "latih": latih.mean(axis=1), "uji": uji.mean(axis=1)}
    )
    .round(2)
    .to_string(index=False)
)

fig, ax = plt.subplots(figsize=(7, 4))
ax.plot(
    dalam,
    latih.mean(axis=1),
    color="#64748B",
    linewidth=2,
    marker="s",
    label="data latih",
)
ax.plot(
    dalam,
    uji.mean(axis=1),
    color="#4F46E5",
    linewidth=2,
    marker="o",
    label="data uji",
)
ax.set_title("Makin dalam pohonnya, makin hafal, bukan makin pintar")
ax.set_xlabel("Kedalaman maksimum pohon")
ax.set_ylabel("ROC AUC")
ax.legend(frameon=False)
plt.show()
```

```output
 kedalaman  latih  uji
         1   0.65 0.63
         2   0.74 0.71
         3   0.81 0.77
         4   0.85 0.79
         5   0.88 0.79
         6   0.92 0.76
         8   0.97 0.72
        10   0.99 0.69
        14   1.00 0.65
```

![Skor data latih terus naik sedangkan skor data uji turun setelah kedalaman tertentu](/figures/overfitting.png)

Skor latih terus naik sampai sempurna, tetapi skor uji justru turun setelah titik tertentu. Kedalaman terbaik ada di puncak garis data uji.

# Menyetel hyperparameter {#tuning 11}

**Hyperparameter** adalah pengaturan yang kamu pilih sebelum model belajar, seperti kedalaman pohon atau `alpha`. `GridSearchCV` mencoba semua kombinasi dengan cross-validation.

```python
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GridSearchCV, train_test_split

df = pd.read_csv("pelanggan.csv")
X, y = df[["usia", "lama_bulan", "tagihan_ribu", "keluhan"]], df["berhenti"]
X_latih, X_uji, y_latih, y_uji = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

pencarian = GridSearchCV(
    RandomForestClassifier(n_estimators=100, random_state=42),
    param_grid={"max_depth": [3, 6, None], "min_samples_leaf": [1, 5, 20]},
    cv=5,
    scoring="roc_auc",
)
pencarian.fit(X_latih, y_latih)

print("terbaik:", pencarian.best_params_)
print("skor cross-validation:", round(pencarian.best_score_, 3))
print("skor data uji        :", round(pencarian.score(X_uji, y_uji), 3))
```

```output
terbaik: {'max_depth': 6, 'min_samples_leaf': 5}
skor cross-validation: 0.828
skor data uji        : 0.792
```

Data uji hanya dipakai **sekali**, di akhir. Kalau kamu bolak-balik menyetel sampai skor data uji membaik, data uji itu sudah ikut dipelajari, dan skornya tidak lagi jujur.

Kalau kombinasinya terlalu banyak, `RandomizedSearchCV` mencoba sebagian secara acak dan biasanya hampir sama baiknya.

# ROC dan memilih batas keputusan {#roc-threshold 12}

Batas 0,5 tidak selalu tepat. **Kurva ROC** memperlihatkan semua kemungkinan batas, dan **AUC** merangkumnya dalam satu angka: 0,5 sama dengan menebak, dan 1 sempurna.

```python
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("pelanggan.csv")
X, y = df[["usia", "lama_bulan", "tagihan_ribu", "keluhan"]], df["berhenti"]
X_latih, X_uji, y_latih, y_uji = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_latih, y_latih)
peluang = model.predict_proba(X_uji)[:, 1]
print("AUC:", round(roc_auc_score(y_uji, peluang), 3))

for batas in [0.5, 0.3, 0.2]:
    tebakan = (peluang >= batas).astype(int)
    recall, precision = recall_score(y_uji, tebakan), precision_score(y_uji, tebakan)
    print(
        f"batas {batas}: menghubungi {tebakan.sum():3} orang,"
        f" recall={recall:.2f}, precision={precision:.2f}"
    )
```

```output
AUC: 0.801
batas 0.5: menghubungi  17 orang, recall=0.31, precision=0.65
batas 0.3: menghubungi  39 orang, recall=0.58, precision=0.54
batas 0.2: menghubungi  68 orang, recall=0.69, precision=0.37
```

Menurunkan batas berarti lebih banyak pelanggan berisiko yang ditemukan, tetapi lebih banyak pula yang dihubungi tanpa perlu. Pilih berdasarkan biayanya.

```python
UNTUNG, BIAYA = 500, 60   # ribu rupiah: menyelamatkan pelanggan, menghubungi satu orang

for batas in [0.5, 0.3, 0.2, 0.1]:
    tebakan = peluang >= batas
    hasil = UNTUNG * (tebakan & (y_uji == 1)).sum() - BIAYA * tebakan.sum()
    print(f"batas {batas}: {hasil:,} ribu rupiah")
```

```output
batas 0.5: 4,480 ribu rupiah
batas 0.3: 8,160 ribu rupiah
batas 0.2: 8,420 ribu rupiah
batas 0.1: 8,940 ribu rupiah
```

Di sini batas yang rendah lebih menguntungkan, karena kehilangan satu pelanggan jauh lebih mahal daripada menghubungi satu orang. Contoh ini menganggap setiap pelanggan berisiko yang dihubungi pasti bertahan. Di dunia nyata, ganti dengan tingkat keberhasilanmu sendiri. Idealnya batas dipilih dengan data validasi, bukan data uji.

# Latihan

Bandingkan tiga model pada `pelanggan.csv` dengan cross-validation 5 bagian dan ukuran `roc_auc`: regresi logistik (dengan scaling), decision tree tanpa batas, dan random forest (`n_estimators=100, min_samples_leaf=5`). Tampilkan rata-rata dan simpangan bakunya. Model mana yang kamu pilih?

## Solusi

```python
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

df = pd.read_csv("pelanggan.csv")
X, y = df[["usia", "lama_bulan", "tagihan_ribu", "keluhan"]], df["berhenti"]

model = {
    "regresi logistik": make_pipeline(StandardScaler(), LogisticRegression()),
    "decision tree": DecisionTreeClassifier(random_state=42),
    "random forest": RandomForestClassifier(
        n_estimators=100, min_samples_leaf=5, random_state=42
    ),
}
for nama, m in model.items():
    skor = cross_val_score(m, X, y, cv=5, scoring="roc_auc")
    print(f"{nama:17} {skor.mean():.3f} (simpangan baku {skor.std():.3f})")
```

```output
regresi logistik  0.841 (simpangan baku 0.031)
decision tree     0.671 (simpangan baku 0.050)
random forest     0.825 (simpangan baku 0.023)
```

Regresi logistik dan random forest hampir setara, jadi regresi logistik pilihan yang masuk akal: lebih sederhana, lebih cepat, dan mudah dijelaskan.

# Kuis

## Apa keuntungan cross-validation dibanding satu kali pembagian data?

- [ ] Lebih cepat
- [x] Hasilnya tidak bergantung pada satu pembagian yang kebetulan
- [ ] Tidak butuh data latih
- [ ] Selalu menaikkan akurasi

> Setiap bagian data bergiliran menjadi data uji, sehingga penilaiannya lebih bisa dipercaya.

## Skor data latih dan data uji sama-sama rendah. Apa masalahnya?

- [x] Underfitting
- [ ] Overfitting
- [ ] Kebocoran data
- [ ] Data uji terlalu besar

> Modelnya terlalu sederhana untuk menangkap polanya. Coba model yang lebih rumit atau fitur yang lebih baik.

## Kapan data uji sebaiknya dipakai?

- [ ] Setiap kali mengubah hyperparameter
- [ ] Saat melatih model
- [x] Sekali, di akhir
- [ ] Tidak perlu dipakai

> Kalau dipakai berkali-kali untuk memilih, data uji ikut dipelajari dan skornya terlalu optimistis.

## Apa akibat menurunkan batas keputusan dari 0,5 ke 0,2?

- [x] Recall naik, dan precision biasanya turun
- [ ] Recall dan precision sama-sama turun
- [ ] AUC naik
- [ ] Modelnya harus dilatih ulang

> Lebih banyak data ditebak positif, sehingga lebih banyak yang ditemukan, tetapi lebih banyak pula yang keliru.

## Model dengan AUC 0,5 artinya apa?

- [ ] Benar 50% dari waktu, sehingga cukup baik
- [x] Tidak lebih baik daripada menebak secara acak
- [ ] Sempurna
- [ ] Precision dan recall-nya sama

> AUC 0,5 berarti model tidak bisa membedakan kedua kelas.
