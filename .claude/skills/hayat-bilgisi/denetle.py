"""Metin tablosunu oyunun kendi içerik testiyle denetler (F10-B).

Kullanım: python3 -I .claude/skills/hayat-bilgisi/denetle.py <tablo.md>
Çıkış: 0 temiz, 1 sorun var, 2 tablo okunamadı.
"""
import json
import re
import signal
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
TEST = "biçim ve içerik kuralları"


def fail(msg):
    print(f"OKUNAMADI: {msg}")
    sys.exit(2)


def parse(text):
    steps, move, new_images, problems = [], None, [], []
    for raw in text.splitlines():
        cells = [c.strip() for c in raw.strip().strip("|").split("|")]
        if not raw.strip().startswith("|") or len(cells) != 6:
            continue
        kind, _, extra = (p.strip() for p in cells[1].partition(":"))
        if kind == "tür" or set(kind) <= {"-"}:
            continue
        line = {"id": cells[2], "text": cells[3]}
        image = cells[5].strip("`")
        scene = {"face": cells[4]}
        if image not in ("", "-"):
            name, is_new = re.subn(r"\s*\(yeni\)$", "", image)
            scene["image"] = f"assets/img/{name}"
            exists = (ROOT / "public" / scene["image"]).exists()
            if is_new and not exists:
                new_images.append(name)
            elif not exists:
                problems.append(f"görsel repoda yok: {name}")
        if kind == "hikâye":
            steps.append({**line, **scene, "kind": "story"})
        elif kind == "soru":
            steps.append({**line, **scene, "kind": "question", "answer": extra})
        elif kind in ("evet", "hayır") and steps and steps[-1]["kind"] == "question":
            steps[-1]["yes" if kind == "evet" else "no"] = line
        elif kind == "hareket" and move is None:
            move = {**scene, "type": extra, "request": line}
        elif kind == "kapanış" and move:
            move["done"] = line
        else:
            fail(f"beklenmeyen satır: {raw.strip()}")
    if not steps:
        fail("tabloda adım yok")
    if any(s["kind"] == "question" and not {"yes", "no"} <= s.keys() for s in steps):
        fail("sorunun evet ya da hayır karşılığı eksik")
    if move and "done" not in move:
        fail("hareketin kapanışı eksik")
    return {"steps": steps, **({"move": move} if move else {})}, new_images, problems


def possible_names(text):
    data = json.loads((ROOT / "content/names-tr.json").read_text("utf-8"))
    names = {n["text"] for key in ("girls", "boys") for n in data[key]}
    # Onay satırındaki "Serkan" beklenir
    return sorted((set(re.findall(r"[^\W\d_]+", text)) & names) - {"Serkan"})


def main():
    if len(sys.argv) != 2:
        fail("tek tablo dosyası ver")
    text = Path(sys.argv[1]).read_text("utf-8")
    chapter, new_images, problems = parse(text)
    heading = re.match(r"# \S+?-([a-z][a-z0-9-]*):", text)
    if not heading:
        fail("ilk satır '# <iş>-<başlık id>: …' olmalı")
    target = ROOT / "content/life" / f"{heading[1]}.json"
    # Bölüm dosyası başlığı hazır yapar: var olana dokunma, geçiciyi hep sil
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(1))
    try:
        with target.open("x", encoding="utf-8") as f:
            json.dump(chapter, f, ensure_ascii=False)
    except FileExistsError:
        fail(f"{heading[1]} zaten hazır bir bölüm")
    try:
        run = subprocess.run(
            ["pnpm", "exec", "vitest", "run", "src/content/life.test.ts", "-t", TEST],
            cwd=ROOT, capture_output=True, text=True, timeout=120,
        )
    finally:
        target.unlink()
    out = re.sub(r"\x1b\[[0-9;]*m", "", run.stdout + run.stderr)
    if run.returncode:
        found = re.findall(r'^\s*\+\s+"(.+)",?$', out, re.M)
        problems += found or [f"test koşmadı:\n{out[-1500:]}"]
    elif "1 passed" not in out:
        problems.append("içerik testi bulunamadı; adı değişmiş olabilir")

    lines = len(chapter["steps"]) + 2 * sum(s["kind"] == "question" for s in chapter["steps"])
    lines += 2 if "move" in chapter else 0
    print(f"ses satırı: {lines} · yeni görsel: {', '.join(new_images) or 'yok'}")
    for name in possible_names(text):
        print(f"ad olabilir: {name}")
    for p in problems:
        print(f"SORUN: {p}")
    print("SONUÇ:", "sorun var" if problems else "temiz")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
