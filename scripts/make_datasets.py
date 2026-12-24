# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "pandas"]
# ///
"""Membuat dataset latihan fiktif di public/data. Hasilnya selalu sama karena seed dikunci.

    uv run scripts/make_datasets.py
"""

from pathlib import Path

import numpy as np
import pandas as pd

OUTPUT = Path(__file__).parent.parent / "public/data"
KOTA = ["Jakarta", "Bandung", "Surabaya", "Medan", "Makassar"]
HARGA = {"Elektronik": 850, "Fashion": 220, "Makanan": 65, "Buku": 95}  # ribu rupiah


def penjualan(rng):
    """Transaksi toko online selama 2025. Harga dalam ribuan rupiah."""
    n = 600
    kategori = rng.choice(list(HARGA), n, p=[0.2, 0.3, 0.35, 0.15])
    # Penjualan ramai menjelang Lebaran (Maret) dan di akhir tahun.
    bobot = np.array([6, 6, 12, 6, 7, 7, 8, 8, 8, 9, 11, 12])
    bulan = rng.choice(np.arange(1, 13), n, p=bobot / bobot.sum())
    tanggal = pd.to_datetime([f"2025-{b:02d}-{h:02d}" for b, h in zip(bulan, rng.integers(1, 29, n))])
    harga = np.array([HARGA[k] for k in kategori]) * rng.lognormal(0, 0.35, n)
    df = pd.DataFrame({
        "tanggal": tanggal,
        "kota": rng.choice(KOTA, n, p=[0.34, 0.22, 0.2, 0.14, 0.1]),
        "kategori": kategori,
        "jumlah": rng.choice([1, 2, 3, 4], n, p=[0.5, 0.28, 0.15, 0.07]),
        "harga": harga.round(0).astype(int),
        "usia": rng.normal(32, 8, n).clip(17, 65).round().astype(int),
    })
    df["rating"] = rng.choice([1, 2, 3, 4, 5], n, p=[0.04, 0.06, 0.15, 0.35, 0.4])
    df = df.sort_values("tanggal", ignore_index=True)
    df.insert(0, "id", np.arange(1, n + 1))
    return df


def penjualan_kotor(bersih, rng):
    """Potongan 60 baris yang sengaja dirusak untuk latihan data cleaning."""
    df = bersih.sample(60, random_state=7).sort_values("id", ignore_index=True).drop(columns="rating")
    df["tanggal"] = df["tanggal"].dt.strftime("%Y-%m-%d")
    df["harga"] = [f"Rp {h:,}".replace(",", ".") for h in df["harga"] * 1000]
    acak = lambda k: rng.choice(len(df), k, replace=False)
    df["kota"] = df["kota"].astype(object)
    for i in acak(14):
        df.loc[i, "kota"] = rng.choice([df.loc[i, "kota"].upper(), df.loc[i, "kota"].lower(), f" {df.loc[i, 'kota']} "])
    df["usia"] = df["usia"].astype(float)
    df.loc[acak(7), "usia"] = np.nan
    df.loc[acak(4), "kota"] = np.nan
    df.loc[acak(2), "usia"] = [230, 3]
    df.loc[acak(2), "tanggal"] = "tidak diketahui"
    return pd.concat([df, df.iloc[[5, 21, 40]]], ignore_index=True)


def rumah(rng):
    """Harga rumah dalam juta rupiah."""
    n = 300
    bangunan = rng.normal(95, 35, n).clip(30, 240).round()
    tanah = (bangunan * rng.uniform(0.9, 1.8, n)).round()
    kamar = (bangunan / 38 + rng.normal(0, 0.6, n)).round().clip(1, 6).astype(int)
    usia = rng.integers(0, 31, n)
    jarak = rng.gamma(2.5, 4, n).clip(0.5, 40).round(1)
    harga = 180 + 5.2 * bangunan + 3.1 * tanah + 25 * kamar - 6 * usia - 14 * jarak + rng.normal(0, 85, n)
    return pd.DataFrame({
        "luas_bangunan": bangunan.astype(int), "luas_tanah": tanah.astype(int), "kamar": kamar,
        "usia_bangunan": usia, "jarak_pusat_km": jarak, "harga_juta": harga.clip(120).round().astype(int),
    })


def pelanggan(rng):
    """Pelanggan layanan internet. Kolom berhenti = 1 bila pelanggan berhenti berlangganan."""
    n = 1000
    paket = rng.choice(["Basic", "Standar", "Premium"], n, p=[0.45, 0.35, 0.2])
    lama = rng.gamma(1.8, 13, n).clip(1, 72).round().astype(int)
    keluhan = rng.poisson(1.2, n)
    tagihan = (pd.Series(paket).map({"Basic": 180, "Standar": 300, "Premium": 480}) + rng.normal(0, 30, n)).round().astype(int)
    usia = rng.normal(37, 11, n).clip(18, 75).round().astype(int)
    skor = -1.3 + 1.1 * keluhan - 0.1 * lama + 0.003 * (tagihan - 250) + rng.normal(0, 0.3, n)
    berhenti = (rng.random(n) < 1 / (1 + np.exp(-skor))).astype(int)
    return pd.DataFrame({
        "usia": usia, "lama_bulan": lama, "paket": paket, "tagihan_ribu": tagihan,
        "keluhan": keluhan, "berhenti": berhenti,
    })


def pengunjung(rng):
    """Perilaku belanja pengunjung toko, untuk clustering."""
    pusat = [(3, 250, 90), (4, 1500, 60), (14, 450, 80), (16, 1700, 50)]  # kunjungan, belanja, banyaknya
    bagian = [
        np.column_stack([rng.normal(k, 1.4, n).clip(1), rng.normal(b, 0.16 * b + 40, n).clip(30)])
        for k, b, n in pusat
    ]
    data = rng.permutation(np.vstack(bagian))
    return pd.DataFrame({"kunjungan_per_bulan": data[:, 0].round(1), "belanja_ribu": data[:, 1].round().astype(int)})


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    jual = penjualan(np.random.default_rng(42))
    tabel = {
        "penjualan": jual,
        "penjualan_kotor": penjualan_kotor(jual, np.random.default_rng(1)),
        "rumah": rumah(np.random.default_rng(42)),
        "pelanggan": pelanggan(np.random.default_rng(42)),
        "pengunjung": pengunjung(np.random.default_rng(42)),
    }
    for nama, df in tabel.items():
        df.to_csv(OUTPUT / f"{nama}.csv", index=False)
        print(f"{nama}.csv: {len(df)} baris, {len(df.columns)} kolom")


if __name__ == "__main__":
    main()
