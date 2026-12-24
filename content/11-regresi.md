---
title: Regresi
level: 3
summary: Memprediksi angka, membaca koefisien, dan mengukur kesalahannya.
---

# Regresi linear pertama {#regresi-linear 11}

**Regresi linear** mencari garis yang paling dekat dengan semua titik data. Kita mulai dengan satu fitur: menebak harga rumah dari luas bangunannya, memakai [rumah.csv](/data/rumah.csv).

```python
import pandas as pd
from sklearn.linear_model import LinearRegression

df = pd.read_csv("rumah.csv")
X, y = df[["luas_bangunan"]], df["harga_juta"]

model = LinearRegression().fit(X, y)
print(f"harga = {model.intercept_:.1f} + {model.coef_[0]:.1f} x luas")

baru = pd.DataFrame({"luas_bangunan": [100]})
print(f"rumah 100 m2: sekitar Rp{model.predict(baru)[0]:.0f} juta")
```

```output
harga = -54.1 + 10.0 x luas
rumah 100 m2: sekitar Rp947 juta
```

**Koefisien** menunjukkan perubahan harga untuk setiap tambahan satu meter persegi. **Intercept** adalah titik awal garisnya. Jangan diartikan sebagai harga rumah berukuran 0 m², karena tidak ada data seperti itu.

```python
import matplotlib.pyplot as plt
import pandas as pd
from sklearn.linear_model import LinearRegression

df = pd.read_csv("rumah.csv")
model = LinearRegression().fit(df[["luas_bangunan"]], df["harga_juta"])
garis = pd.DataFrame({"luas_bangunan": [30, 200]})

fig, ax = plt.subplots(figsize=(7, 4))
ax.scatter(df["luas_bangunan"], df["harga_juta"], color="#4F46E5", alpha=0.35)
ax.plot(garis["luas_bangunan"], model.predict(garis), color="#0F172A", linewidth=2)
ax.set_title("Garis regresi mengikuti pola harga rumah")
ax.set_xlabel("Luas bangunan (m²)")
ax.set_ylabel("Harga (juta rupiah)")
plt.show()
```

![Titik harga rumah menurut luas bangunan dengan garis regresi](/figures/regresi-garis.png)

# Banyak fitur sekaligus {#banyak-fitur 11}

Harga rumah tidak hanya ditentukan oleh luasnya. Menambah fitur semudah menambah kolom.

```python
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split

df = pd.read_csv("rumah.csv")
X, y = df.drop(columns="harga_juta"), df["harga_juta"]
X_latih, X_uji, y_latih, y_uji = train_test_split(X, y, test_size=0.2, random_state=42)

model = LinearRegression().fit(X_latih, y_latih)
print(pd.Series(model.coef_, index=X.columns).round(1))
```

```output
luas_bangunan      5.9
luas_tanah         2.8
kamar             21.2
usia_bangunan     -5.6
jarak_pusat_km   -13.9
dtype: float64
```

Setiap koefisien dibaca *dengan menganggap fitur lain tetap*. Contohnya, setiap tambahan satu kilometer dari pusat kota menurunkan harga sekitar Rp14 juta untuk rumah yang ukuran, kamar, dan usianya sama.

Ingat modul EDA? Korelasi usia bangunan dengan harga tampak nyaris nol. Setelah ukurannya diperhitungkan, pengaruhnya terlihat: rumah yang lebih tua memang lebih murah.

> **Hati-hati:** kalau dua fitur sangat mirip, seperti luas bangunan dan luas tanah, koefisien masing-masing menjadi tidak stabil. Prediksinya tetap baik, tetapi jangan terlalu percaya pada arti setiap angkanya.

# Mengukur kesalahan regresi {#metrik-regresi 11}

Tiga ukuran yang paling sering dipakai:

- **MAE**: rata-rata selisih antara tebakan dan kenyataan. Satuannya sama dengan target, jadi mudah dijelaskan.
- **RMSE**: mirip MAE, tetapi kesalahan besar dihukum lebih berat.
- **R²**: bagian dari keragaman target yang bisa dijelaskan model. Nilai 1 sempurna, dan 0 sama dengan selalu menebak rata-rata.

```python
import pandas as pd
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import train_test_split

df = pd.read_csv("rumah.csv")
X, y = df.drop(columns="harga_juta"), df["harga_juta"]
X_latih, X_uji, y_latih, y_uji = train_test_split(
    X, y, test_size=0.2, random_state=42
)

for nama, model in [
    ("menebak rata-rata", DummyRegressor()),
    ("regresi linear", LinearRegression()),
]:
    tebakan = model.fit(X_latih, y_latih).predict(X_uji)
    print(
        f"{nama:18} MAE={mean_absolute_error(y_uji, tebakan):.0f}"
        f"  RMSE={root_mean_squared_error(y_uji, tebakan):.0f}"
        f"  R2={r2_score(y_uji, tebakan):.2f}"
    )
```

```output
menebak rata-rata  MAE=281  RMSE=344  R2=-0.00
regresi linear     MAE=83  RMSE=99  R2=0.92
```

Selalu bandingkan dengan **baseline** yang sederhana, seperti menebak rata-rata. Tanpa pembanding, kamu tidak tahu apakah angka MAE itu bagus.

# Regularisasi: Ridge dan Lasso {#regularisasi 11}

Kalau fiturnya banyak dan datanya sedikit, regresi linear mudah **overfitting**: hafal data latih, tetapi buruk pada data baru. **Regularisasi** menahan koefisien supaya tidak terlalu besar.

Di contoh ini, kita sengaja menambahkan 60 kolom acak yang tidak berguna, dan hanya memakai 90 rumah untuk belajar.

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import Lasso, LinearRegression, Ridge
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("rumah.csv")
rng = np.random.default_rng(0)
acak = pd.DataFrame(rng.normal(size=(len(df), 60))).add_prefix("acak_")
X = pd.concat([df.drop(columns="harga_juta"), acak], axis=1)
X_latih, X_uji, y_latih, y_uji = train_test_split(
    X, df["harga_juta"], train_size=90, random_state=1
)

for nama, model in [
    ("linear", LinearRegression()),
    ("ridge", Ridge(alpha=10)),
    ("lasso", Lasso(alpha=10)),
]:
    pipa = make_pipeline(StandardScaler(), model).fit(X_latih, y_latih)
    nol = int((pipa[-1].coef_ == 0).sum())
    latih, uji = pipa.score(X_latih, y_latih), pipa.score(X_uji, y_uji)
    print(f"{nama:7} latih={latih:.2f}  uji={uji:.2f}  koefisien nol={nol}")
```

```output
linear  latih=0.98  uji=0.73  koefisien nol=0
ridge   latih=0.97  uji=0.86  koefisien nol=0
lasso   latih=0.95  uji=0.92  koefisien nol=48
```

- **Ridge** mengecilkan semua koefisien.
- **Lasso** membuat sebagian koefisien menjadi tepat nol, sehingga sekaligus memilih fitur.

`alpha` mengatur kekuatannya: makin besar, makin sederhana modelnya. Nilai terbaik dicari dengan cross-validation, yang dibahas di modul terakhir. Lakukan scaling lebih dulu, karena hukumannya bergantung pada besar koefisien.

# Latihan

Latih regresi linear pada `rumah.csv` memakai *hanya* `luas_bangunan` dan `jarak_pusat_km` (80:20, `random_state=42`). Berapa MAE-nya, dan seberapa jauh dari model yang memakai semua fitur?

## Solusi

```python
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

df = pd.read_csv("rumah.csv")
semua = [kolom for kolom in df.columns if kolom != "harga_juta"]

for fitur in [["luas_bangunan", "jarak_pusat_km"], semua]:
    X_latih, X_uji, y_latih, y_uji = train_test_split(
        df[fitur], df["harga_juta"], test_size=0.2, random_state=42
    )
    model = LinearRegression().fit(X_latih, y_latih)
    print(
        len(fitur),
        "fitur, MAE:",
        round(mean_absolute_error(y_uji, model.predict(X_uji)), 1),
    )
```

```output
2 fitur, MAE: 89.8
5 fitur, MAE: 82.8
```

# Kuis

## Koefisien `jarak_pusat_km` adalah -14. Apa artinya?

- [ ] Rumah 14 km dari pusat harganya nol
- [x] Setiap tambahan 1 km menurunkan harga 14 juta, bila fitur lain sama
- [ ] Jarak tidak berpengaruh
- [ ] Modelnya salah karena angkanya negatif

> Tanda negatif berarti berlawanan arah, dan artinya berlaku saat fitur lain tetap.

## MAE model harga rumah adalah 83 juta. Bagaimana menjelaskannya ke atasan?

- [ ] Modelnya 83% akurat
- [x] Rata-rata tebakan kita meleset sekitar Rp83 juta
- [ ] Harga rumah rata-rata Rp83 juta
- [ ] Semua tebakan meleset tepat Rp83 juta

> MAE memakai satuan yang sama dengan target, sehingga mudah dijelaskan.

## Apa arti R² = 0?

- [ ] Modelnya sempurna
- [x] Modelnya tidak lebih baik daripada selalu menebak rata-rata
- [ ] Datanya kosong
- [ ] Semua koefisiennya negatif

> R² membandingkan model dengan tebakan rata-rata. Nilainya bahkan bisa negatif kalau lebih buruk dari itu.

## Skor data latih 0,95 dan data uji 0,60. Apa yang terjadi?

- [ ] Underfitting
- [x] Overfitting
- [ ] Datanya sudah ideal
- [ ] Target dan fiturnya tertukar

> Model hafal data latih tetapi gagal pada data baru. Regularisasi atau lebih banyak data bisa membantu.

## Apa perbedaan utama Lasso dan Ridge?

- [ ] Lasso hanya untuk klasifikasi
- [x] Lasso bisa membuat koefisien menjadi tepat nol
- [ ] Ridge tidak punya `alpha`
- [ ] Ridge selalu lebih akurat

> Karena itu Lasso sekaligus berfungsi memilih fitur.
