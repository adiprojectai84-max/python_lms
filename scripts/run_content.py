# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "pandas", "matplotlib", "seaborn", "scipy", "scikit-learn"]
# ///
"""Menjalankan semua contoh Python di content/ dan menuliskan output aslinya.

    uv run scripts/run_content.py            perbarui blok output dan gambar
    uv run scripts/run_content.py --check    hanya periksa, tanpa mengubah berkas
    uv run scripts/run_content.py 08 09      modul tertentu saja

Blok ```python dijalankan berurutan dan berbagi variabel di dalam satu materi. Blok ```output
di bawahnya diisi otomatis. Kalau kode membuat grafik, tulis ![keterangan](/figures/nama.png)
setelahnya dan grafiknya disimpan ke sana. Tulis ```python error bila kodenya memang harus error.
"""

import contextlib
import io
import os
import re
import sys
import traceback
import warnings
from pathlib import Path

os.environ["MPLBACKEND"] = "Agg"
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402

ROOT = Path(__file__).parent.parent
BLOCK = re.compile(
    r"^```python(?P<error> error)?\n(?P<code>.*?)^```\n"
    r"(?P<output>\n```output\n.*?^```\n)?"
    r"(?P<figure>\n!\[[^\]]*\]\(/figures/(?P<name>[\w-]+\.png)\)\n)?",
    re.S | re.M,
)


def run(code, scope, expect_error):
    """Jalankan kode dan kembalikan apa yang dicetaknya."""
    printed = io.StringIO()
    with contextlib.redirect_stdout(printed):
        try:
            exec(compile(code, "<materi>", "exec"), scope)
        except Exception as error:
            if not expect_error:
                raise
            print(f"{type(error).__name__}: {error}")
        else:
            if expect_error:
                raise AssertionError("kode ini seharusnya error")
    return "\n".join(line.rstrip() for line in printed.getvalue().rstrip().split("\n"))


def process(path, check):
    problems = []
    scope = {}
    position = 0

    def replace(match):
        nonlocal scope, position
        # Materi baru dimulai: kosongkan variabel.
        if re.search(r"^# .*(\{#|Latihan)", source[position:match.start()], re.M):
            scope = {"__name__": "__main__"}
            np.random.seed(0)
            plt.close("all")
        position = match.start()
        line = source.count("\n", 0, match.start()) + 1
        try:
            printed = run(match["code"], scope, bool(match["error"]))
        except Exception:
            problems.append(f"{path.name}:{line}\n{traceback.format_exc(limit=-1)}")
            return match[0]

        if plt.get_fignums():
            if not match["name"]:
                problems.append(f"{path.name}:{line} membuat grafik tanpa ![keterangan](/figures/...)")
            elif not check:
                plt.savefig(ROOT / "public/figures" / match["name"], dpi=160, bbox_inches="tight")
            plt.close("all")

        output = f"\n```output\n{printed}\n```\n" if printed else ""
        fence = f"```python{match['error'] or ''}\n{match['code']}```\n"
        return fence + output + (match["figure"] or "")

    source = path.read_text(encoding="utf-8")
    result = BLOCK.sub(replace, source)
    if check and result != source and not problems:
        problems.append(f"{path.name}: output tidak sama dengan hasil sebenarnya")
    if not check:
        path.write_text(result, encoding="utf-8")
    return len(BLOCK.findall(source)), problems


def main():
    args = sys.argv[1:]
    check = "--check" in args
    chosen = [arg for arg in args if not arg.startswith("--")]
    files = [p for p in sorted((ROOT / "content").glob("*.md")) if not chosen or p.name[:2] in chosen]
    os.chdir(ROOT / "public/data")  # supaya pd.read_csv("penjualan.csv") menemukan berkasnya
    (ROOT / "public/figures").mkdir(exist_ok=True)
    warnings.simplefilter("ignore")
    plt.rcParams.update({"figure.figsize": (7, 4), "axes.spines.top": False, "axes.spines.right": False})

    total, problems = 0, []
    for path in files:
        count, found = process(path, check)
        total += count
        problems += found
    print(f"{len(files)} modul, {total} blok kode, {len(problems)} masalah")
    print("\n".join(problems))
    sys.exit(bool(problems))


if __name__ == "__main__":
    main()
