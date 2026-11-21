"""Prepara as imagens do site a partir de materiais JÁ EXISTENTES do jogo (só leitura no projeto Godot).

Uso (na raiz do projeto web): npm run images   (ou python3 scripts/build/preparar_imagens.py)
Variáveis: TDB_GAME_ROOT (padrão ../novo-projeto-de-jogo) e TDB_REVISOES (padrão ../revisoes).

Só entra o que tem licença/permissão compatível com divulgação (docs/CONTEUDO.md, "Materiais"):
- camadas do fundo do menu (renders dos modelos próprios do jogo, sem material de terceiros);
- pergaminho (gerado por código);
- ilustrações e silhuetas do Bestiário, MENOS o caranguejo gigante (licença do modelo provisória); as do Kraken
  derivam de Thal'Zuur (Brian Trepanier, CC BY 4.0) e levam atribuição na página de créditos;
- capturas reais de desenvolvimento (etapa do roteiro visual de 2026-11-06), identificadas como tal.
NÃO entram: logo.png e moldura do minimapa (origem a confirmar), vídeos do menu (licença pendente), GLBs, texturas
originais de modelos de terceiros, builds.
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

BESTIARY = ["kraken", "trench_serpent", "abyss_herald", "drowned_wraith", "coral_colossus", "tide_widow", "titan_crab",
            "abyssal", "guardian", "deep_spawn", "hull_swallower", "fosse_leviathan", "siren"]
GALLERY = {
    "vila-dia": "depois_perto_dia.png",
    "vila-noite": "depois_perto_noite.png",
    "tempestade": "depois_perto_tempestade.png",
    "kraken-ameaca": "depois_ameaca_rts.png",
    "ameaca-perto": "depois_ameaca_perto.png",
    "mata": "depois_mata_perto.png",
    "mar-aberto": "depois_mar_aberto.png",
    "entardecer": "depois_rts_entardecer.png",
    "hud-casa": "depois_hud_casa.png",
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


def main():
    menu = GAME / "assets/ui/menu/fundo"
    for name, widths in (("vila", [960, 1600]), ("gale", [480, 767])):
        save(Image.open(menu / f"{name}.png").convert("RGBA"), f"hero/{name}", widths)
    # Folha de quadros do tentáculo do menu: 6 × 4 quadros de 560 × 512 (menu_backdrop.gd). Vai inteira, a meia
    # resolução (quadros de 280 × 256), para a animação em passos da abertura; e um quadro avulso para imagens fixas.
    sheet = Image.open(menu / "tentaculo_folha.png").convert("RGBA")
    save(sheet, "hero/tentaculo_folha", [1680], 78)
    first = sheet.crop((0, 0, 560, 512))
    save(first, "hero/tentaculo", [280, 560])
    save(Image.open(GAME / "assets/ui/pergaminho/pergaminho.png").convert("RGB"), "textura/pergaminho", [800, 1600], 70)
    for c in BESTIARY:
        save(Image.open(GAME / f"assets/ui/bestiario/{c}.png").convert("RGBA"), f"bestiario/{c}", [480, 900])
        save(Image.open(GAME / f"assets/ui/bestiario/{c}_silhueta.png").convert("RGBA"), f"bestiario/{c}_silhueta", [480])
    shots = REV / "etapa3-visual/d5"
    for key, file in GALLERY.items():
        img = Image.open(shots / file).convert("RGB")
        save(img, f"galeria/{key}", [640, 1280, 1600])
    # Imagem de compartilhamento (Open Graph 1200 × 630): camadas do menu + título na Cinzel do jogo.
    og = Image.new("RGB", (1200, 630), (8, 15, 19))
    sea = Image.new("RGB", (1200, 630), (16, 35, 44))
    mask = Image.linear_gradient("L").resize((1200, 630))
    og = Image.composite(sea, og, mask)
    for i, (x, flip) in enumerate(((-60, False), (760, True))):
        frame = sheet.crop(((i * 7 % 6) * 560, (i % 4) * 512, (i * 7 % 6) * 560 + 560, (i % 4) * 512 + 512))
        if flip:
            frame = frame.transpose(Image.FLIP_LEFT_RIGHT)
        frame = frame.resize((500, 457), Image.LANCZOS)
        og.paste(frame, (x, 230), frame)
    vila = Image.open(menu / "vila.png").convert("RGBA")
    vila.thumbnail((1200, 430))
    og.paste(vila, (0, 630 - vila.height), vila)
    shade = Image.new("RGBA", (1200, 630), (8, 15, 19, 0))
    d = ImageDraw.Draw(shade)
    for y in range(260):
        d.line([(0, y), (1200, y)], fill=(8, 15, 19, int(200 * (1 - y / 260))))
    og = Image.alpha_composite(og.convert("RGBA"), shade)
    draw = ImageDraw.Draw(og)
    font = ImageFont.truetype(str(GAME / "assets/terceiros/fontes/Cinzel.ttf"), 76)
    small = ImageFont.truetype(str(GAME / "assets/terceiros/fontes/Cinzel.ttf"), 26)
    title = "THE DARK BENEATH"
    w = draw.textlength(title, font=font)
    draw.text(((1200 - w) / 2, 70), title, font=font, fill=(215, 199, 166))
    sub = "O verdadeiro perigo está abaixo da superfície"
    w2 = draw.textlength(sub, font=small)
    draw.text(((1200 - w2) / 2, 168), sub, font=small, fill=(185, 154, 100))
    OUT.mkdir(parents=True, exist_ok=True)
    og.convert("RGB").save(OUT / "og-the-dark-beneath.jpg", "JPEG", quality=84, optimize=True)
    # O manifesto vai para src/content (os componentes montam o srcset a partir dele, sem buscar nada em tempo de
    # execução).
    (WEB / "src" / "content" / "image-manifest.json").write_text(json.dumps(manifest, indent=1) + "\n", encoding="utf-8")
    total = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file())
    print(f"imagens: {len(manifest)} conjuntos, {total / 1e6:.1f} MB em {OUT}")


main()
