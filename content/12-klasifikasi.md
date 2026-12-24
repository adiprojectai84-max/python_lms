---
title: Klasifikasi
level: 3
summary: Memprediksi kategori dan menilai model dengan ukuran yang tepat.
---

# Regresi logistik {#regresi-logistik 11}

Walau namanya regresi, **regresi logistik** dipakai untuk klasifikasi. Model ini menghitung peluang antara 0 dan 1, lalu memilih kelas berdasarkan batas 0,5.

Kita akan menebak pelanggan mana yang akan berhenti berlangganan, memakai [pelanggan.csv](/data/pelanggan.csv).

```python
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("pelanggan.csv")
fitur = ["usia", "lama_bulan", "tagihan_ribu", "keluhan"]
X_latih, X_uji, y_latih, y_uji = train_test_split(
    df[fitur], df["berhenti"], test_size=0.2, random_state=42, stratify=df["berhenti"]
)

model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_latih, y_latih)
print("akurasi:", round(model.score(X_uji, y_uji), 3))
print(model.predict_proba(X_uji[:3]).round(2))
```

```output
akurasi: 0.845
[[0.78 0.22]
 [0.82 0.18]
 [0.08 0.92]]
```

Kolom kedua dari `predict_proba` adalah peluang berhenti. Peluang sering lebih berguna daripada jawaban ya atau tidak, karena kamu bisa menghubungi pelanggan yang paling berisiko lebih dulu.

```python
print(pd.Series(model[-1].coef_[0], index=fitur).round(2))
```

```output
usia           -0.05
lama_bulan     -1.54
tagihan_ribu    0.26
keluhan         1.13
dtype: float64
```

Karena fiturnya sudah diskalakan, koefisiennya bisa dibandingkan. Keluhan menaikkan risiko berhenti, dan pelanggan lama cenderung bertahan.

# Decision tree dan random forest {#random-forest 12}

**Decision tree** mengajukan serangkaian pertanyaan ya atau tidak, sehingga mudah dijelaskan.

```python
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text

df = pd.read_csv("pelanggan.csv")
fitur = ["usia", "lama_bulan", "tagihan_ribu", "keluhan"]
X_latih, X_uji, y_latih, y_uji = train_test_split(
    df[fitur], df["berhenti"], test_size=0.2, random_state=42, stratify=df["berhenti"]
)

pohon = DecisionTreeClassifier(max_depth=2, random_state=42).fit(X_latih, y_latih)
print(export_text(pohon, feature_names=fitur))
```

```output
|--- keluhan <= 2.50
|   |--- lama_bulan <= 7.50
|   |   |--- class: 0
|   |--- lama_bulan >  7.50
|   |   |--- class: 0
|--- keluhan >  2.50
|   |--- lama_bulan <= 24.50
|   |   |--- class: 1
|   |--- lama_bulan >  24.50
|   |   |--- class: 0
```

Pohon yang dibiarkan tumbuh tanpa batas akan menghafal data. **Random forest** mengatasinya dengan membuat ratusan pohon yang masing-masing melihat data sedikit berbeda, lalu merata-ratakan jawabannya.

```python
from sklearn.ensemble import RandomForestClassifier

model = {
    "pohon tanpa batas": DecisionTreeClassifier(random_state=42),
    "random forest": RandomForestClassifier(
        n_estimators=300, min_samples_leaf=5, random_state=42
    ),
}
for nama, m in model.items():
    m.fit(X_latih, y_latih)
    latih, uji = m.score(X_latih, y_latih), m.score(X_uji, y_uji)
    print(f"{nama:18} latih={latih:.2f}  uji={uji:.2f}")
```

```output
pohon tanpa batas  latih=1.00  uji=0.82
random forest      latih=0.90  uji=0.85
```

Pohon tanpa batas sempurna di data latih, tetapi paling buruk di data uji. Itulah overfitting.

Random forest juga memberi tahu fitur mana yang paling berpengaruh.

```python
penting = pd.Series(model["random forest"].feature_importances_, index=fitur)
print(penting.sort_values(ascending=False).round(2))
```

```output
lama_bulan      0.38
keluhan         0.29
tagihan_ribu    0.18
usia            0.15
dtype: float64
```

# Precision, recall, dan F1 {#metrik-klasifikasi 13}

Sebagian besar pelanggan tidak berhenti. Model yang selalu menjawab "tidak berhenti" pun punya akurasi tinggi, padahal tidak berguna sama sekali.

```python
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("pelanggan.csv")
fitur = ["usia", "lama_bulan", "tagihan_ribu", "keluhan"]
X_latih, X_uji, y_latih, y_uji = train_test_split(
    df[fitur], df["berhenti"], test_size=0.2, random_state=42, stratify=df["berhenti"]
)

malas = DummyClassifier().fit(X_latih, y_latih)
model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_latih, y_latih)
print("selalu menjawab tidak:", malas.score(X_uji, y_uji))
print("regresi logistik     :", model.score(X_uji, y_uji))
```

```output
selalu menjawab tidak: 0.82
regresi logistik     : 0.845
```

**Confusion matrix** merinci jenis kesalahannya. Baris adalah kenyataan, kolom adalah tebakan.

```python
matriks = confusion_matrix(y_uji, model.predict(X_uji))
print(
    pd.DataFrame(
        matriks,
        index=["bertahan", "berhenti"],
        columns=["ditebak bertahan", "ditebak berhenti"],
    )
)
print(
    classification_report(
        y_uji, model.predict(X_uji), target_names=["bertahan", "berhenti"]
    )
)
```

```output
          ditebak bertahan  ditebak berhenti
bertahan               158                 6
berhenti                25                11
              precision    recall  f1-score   support

    bertahan       0.86      0.96      0.91       164
    berhenti       0.65      0.31      0.42        36

    accuracy                           0.84       200
   macro avg       0.76      0.63      0.66       200
weighted avg       0.82      0.84      0.82       200
```

- **Precision**: dari yang ditebak berhenti, berapa yang memang berhenti?
- **Recall**: dari yang memang berhenti, berapa yang berhasil ditemukan?
- **F1**: gabungan keduanya dalam satu angka.

Pilih berdasarkan akibatnya. Untuk mendeteksi penyakit, melewatkan pasien sakit sangat berbahaya, jadi utamakan recall. Untuk memblokir email spam, membuang email penting lebih merugikan, jadi utamakan precision.

# Latihan

Latih random forest (`n_estimators=300, min_samples_leaf=5, class_weight="balanced", random_state=42`) pada `pelanggan.csv` dengan pembagian yang sama seperti di materi. Bandingkan recall untuk kelas berhenti antara model dengan dan tanpa `class_weight="balanced"`.

## Solusi

```python
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import precision_score, recall_score
from sklearn.model_selection import train_test_split

df = pd.read_csv("pelanggan.csv")
fitur = ["usia", "lama_bulan", "tagihan_ribu", "keluhan"]
X_latih, X_uji, y_latih, y_uji = train_test_split(
    df[fitur],
    df["berhenti"],
    test_size=0.2,
    random_state=42,
    stratify=df["berhenti"],
)

for bobot in [None, "balanced"]:
    model = RandomForestClassifier(
        n_estimators=300, min_samples_leaf=5, class_weight=bobot, random_state=42
    )
    tebakan = model.fit(X_latih, y_latih).predict(X_uji)
    recall, precision = recall_score(y_uji, tebakan), precision_score(y_uji, tebakan)
    print(f"{str(bobot):9} recall={recall:.2f}  precision={precision:.2f}")
```

```output
None      recall=0.33  precision=0.71
balanced  recall=0.58  precision=0.38
```

`class_weight="balanced"` memberi bobot lebih pada kelas yang jarang. Recall naik, dan sebagai gantinya precision turun.

# Kuis

## Dari 1.000 transaksi, 10 di antaranya penipuan. Model selalu menjawab "bukan penipuan". Berapa akurasinya?

- [ ] 1%
- [ ] 50%
- [x] 99%
- [ ] 0%

> Akurasinya 99%, tetapi tidak satu pun penipuan ditemukan. Karena itu akurasi menyesatkan pada data yang tidak seimbang.

## Untuk mendeteksi penyakit serius, ukuran mana yang paling diutamakan?

- [ ] Precision
- [x] Recall
- [ ] Akurasi
- [ ] Jumlah fitur

> Recall mengukur berapa banyak pasien sakit yang berhasil ditemukan. Melewatkan satu orang akibatnya besar.

## Apa keunggulan random forest dibanding satu decision tree?

- [ ] Lebih mudah digambar
- [x] Lebih tahan terhadap overfitting
- [ ] Tidak butuh data latih
- [ ] Selalu 100% akurat

> Kesalahan setiap pohon saling menutupi ketika ratusan pohon digabungkan.

## Apa yang dikembalikan `predict_proba`?

- [ ] Kelas yang ditebak
- [x] Peluang untuk setiap kelas
- [ ] Akurasi model
- [ ] Urutan fitur terpenting

> Setiap baris berisi peluang semua kelas, dan jumlahnya 1.
