"""Prepara as imagens do site a partir de materiais JÁ EXISTENTES do jogo (só leitura no projeto Godot).

Uso (na raiz do projeto web): npm run images   (ou python3 scripts/build/preparar_imagens.py)
Variáveis: TDB_GAME_ROOT (padrão ../novo-projeto-de-jogo) e TDB_REVISOES (padrão ../revisoes).

Só entra o que tem licença/permissão compatível com divulgação (docs/CONTEUDO.md, "Materiais"):
- capturas e clipes do código atual (TDB_CAPTURAS, padrão ../revisoes/capturas-web), gravados por
  scripts/capture/ no workspace isolado;
- logo, moldura do minimapa e quadro do HUB (liberados pela pessoa em 2026-11-21, WEB.1.1);
- pergaminho (gerado por código);
- ilustrações e silhuetas do Bestiário; as do Kraken derivam de Thal'Zuur (Brian Trepanier, CC BY 4.0) e as do
  caranguejo gigante de "Realistic Crab 3D Model" (Pigcraft, CC BY 4.0; liberada pela pessoa em 2026-11-21, WEB.1.2),
  ambas com atribuição na página de créditos.
NÃO entram: áudios de criaturas, The Wharf, o vídeo antigo de abertura (KlingAI), GLBs, texturas originais de
modelos de terceiros, builds. Os vídeos (clipes e HUB) são copiados para public/videos/.
Saída: public/images/** em WebP (larguras responsivas) e o manifesto public/images/manifest.json (dimensões).
"""
import json
import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

WEB = Path(__file__).resolve().parents[2]
GAME = Path(os.environ.get("TDB_GAME_ROOT", WEB.parent / "novo-projeto-de-jogo")).resolve()
REV = Path(os.environ.get("TDB_REVISOES", WEB.parent / "revisoes")).resolve()
OUT = WEB / "public" / "images"

BESTIARY = ["kraken", "trench_serpent", "abyss_herald", "drowned_wraith", "coral_colossus", "tide_widow", "titan_crab", "giant_crab",
            "abyssal", "guardian", "deep_spawn", "hull_swallower", "fosse_leviathan", "siren"]
# Capturas do código ATUAL (WEB.1.1: scripts/capture/capturar_site.gd no workspace isolado) → chave no site.
CAPTURES = Path(os.environ.get("TDB_CAPTURAS", WEB.parent / "revisoes" / "capturas-web")).resolve()
GALLERY = {
    "vila": "fotos/vila.png",
    "vila-hud": "fotos/vila_hud.png",
    "vila-perto": "fotos/vila_perto.png",
    "vila-construcoes": "fotos/vila_construcoes.png",
    "biblioteca": "fotos/construcao_library.png",
    "forja": "fotos/construcao_forge.png",
    "sede": "fotos/construcao_hq.png",
    "armazem": "fotos/construcao_warehouse.png",
    "cais": "fotos/cais_barcos.png",
    "nau": "fotos/nau.png",
    "gale": "fotos/gale.png",
    "entardecer": "fotos/entardecer.png",
    "noite": "fotos/noite.png",
    "tempestade": "fotos/tempestade.png",
    "kraken-ataque": "fotos/kraken_1781.png",
    "kraken-bracos": "fotos/kraken_1535.png",
    "kraken-hud": "fotos/kraken_hud.png",
    "kraken-corpo": "fotos/kraken_corpo.png",
    "hud-pessoa": "fotos/hud_pessoa.png",
    "hud-casa": "fotos/hud_casa.png",
    "menu": "menu.png",
}
manifest = {}


def save(img, rel, widths, quality=82):
    """Grava rel-<w>.webp para cada largura (sem ampliar) e registra no manifesto."""
    variants = []
    for w in widths:
        w = min(w, img.width)
        h = round(img.height * w / img.width)
        path = OUT / f"{rel}-{w}.webp"
        path.parent.mkdir(parents=True, exist_ok=True)
        resized = img.resize((w, h), Image.LANCZOS) if w != img.width else img
        resized.save(path, "WEBP", quality=quality, method=6)
        variants.append({"src": f"/images/{rel}-{w}.webp", "w": w, "h": h})
    manifest[rel] = sorted({v["w"]: v for v in variants}.values(), key=lambda v: v["w"])


def favicons(logo):
    """Favicons a partir do logo (quadrado, fundo transparente; o ícone da Apple leva o fundo escuro do site)."""
    logo = logo.crop(logo.getbbox())
    side = max(logo.size)
    square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    square.paste(logo, ((side - logo.width) // 2, (side - logo.height) // 2), logo)
    public = WEB / "public"
    square.resize((48, 48), Image.LANCZOS).save(public / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    for size in (32, 192):
        square.resize((size, size), Image.LANCZOS).save(public / f"favicon-{size}.png", optimize=True)
    apple = Image.new("RGBA", (180, 180), (8, 15, 19, 255))
    inner = square.resize((164, 164), Image.LANCZOS)
    apple.alpha_composite(inner, (8, 8))
    apple.convert("RGB").save(public / "apple-touch-icon.png", optimize=True)
    old = public / "favicon.svg"
    if old.exists():
        old.unlink()

def main():
    menu = GAME / "assets/ui/menu/fundo"
    save(Image.open(GAME / "assets/ui/pergaminho/pergaminho.png").convert("RGB"), "textura/pergaminho", [800, 1600], 70)
    for c in BESTIARY:
        save(Image.open(GAME / f"assets/ui/bestiario/{c}.png").convert("RGBA"), f"bestiario/{c}", [480, 900])
        save(Image.open(GAME / f"assets/ui/bestiario/{c}_silhueta.png").convert("RGBA"), f"bestiario/{c}_silhueta", [480])
    for key, file in GALLERY.items():
        path = CAPTURES / file
        if not path.exists():
            print("sem captura:", path)
            continue
        save(Image.open(path).convert("RGB"), f"galeria/{key}", [640, 1280, 1920])
    # Capas dos clipes (o quadro do meio de cada um) e os vídeos (copiados como estão).
    videos_out = WEB / "public" / "videos"
    videos_out.mkdir(parents=True, exist_ok=True)
    for capa in sorted((CAPTURES / "videos").glob("*-capa.png")):
        name = capa.name.replace("-capa.png", "")
        save(Image.open(capa).convert("RGB"), f"clipes/{name}", [480, 960])
    for video in sorted((CAPTURES / "videos").glob("*.mp4")):
        target = videos_out / video.name
        if not target.exists() or target.stat().st_size != video.stat().st_size:
            target.write_bytes(video.read_bytes())
    # Marca do jogo: logo, moldura do minimapa e o quadro do HUB (liberados pela pessoa autora em 2026-11-21).
    save(Image.open(GAME / "assets/ui/menu/logo.png").convert("RGBA"), "marca/logo", [160, 320, 640, 848], 88)
    favicons(Image.open(GAME / "assets/ui/menu/logo.png").convert("RGBA"))
    save(Image.open(GAME / "assets/ui/minimapa/moldura_abissal.png").convert("RGBA"), "marca/moldura", [360, 720], 86)
    save(Image.open(GAME / "assets/ui/menu/hub/hub_tempestade_quadro.jpg").convert("RGB"), "hero/hub", [768, 1280], 80)
    # Imagem de compartilhamento (Open Graph 1200 × 630): o HUB do jogo com o logo no centro.
    hub = Image.open(GAME / "assets/ui/menu/hub/hub_tempestade_quadro.jpg").convert("RGB")
    hub = hub.resize((1200, round(hub.height * 1200 / hub.width)), Image.LANCZOS)
    top = max(0, (hub.height - 630) // 2)
    og = hub.crop((0, top, 1200, top + 630)).convert("RGBA")
    shade = Image.new("RGBA", (1200, 630), (8, 15, 19, 0))
    d = ImageDraw.Draw(shade)
    for r in range(320, 0, -4):
        d.ellipse((600 - r * 1.6, 315 - r, 600 + r * 1.6, 315 + r), fill=(8, 15, 19, int(150 * (1 - r / 320))))
    og = Image.alpha_composite(og, shade)
    logo = Image.open(GAME / "assets/ui/menu/logo.png").convert("RGBA")
    logo.thumbnail((560, 480), Image.LANCZOS)
    og.paste(logo, ((1200 - logo.width) // 2, (630 - logo.height) // 2), logo)
    OUT.mkdir(parents=True, exist_ok=True)
    og.convert("RGB").save(OUT / "og-the-dark-beneath.jpg", "JPEG", quality=84, optimize=True)
    # O manifesto vai para src/content (os componentes montam o srcset a partir dele, sem buscar nada em tempo de
    # execução).
    (WEB / "src" / "content" / "image-manifest.json").write_text(json.dumps(manifest, indent=1) + "\n", encoding="utf-8")
    total = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file())
    print(f"imagens: {len(manifest)} conjuntos, {total / 1e6:.1f} MB em {OUT}")


main()
