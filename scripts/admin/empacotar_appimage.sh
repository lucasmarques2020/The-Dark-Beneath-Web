#!/usr/bin/env bash
# Empacota a ferramenta de licenças "TDB Licenças" como AppImage (x86_64), FORA do repositório.
#
#   npm run access:appimage            → ../builds/admin-licencas/TDB-Licencas-x86_64.AppImage
#
# Conteúdo: o Node do sistema (só depende da libc), o núcleo administrativo (scripts/admin), o protocolo
# (shared/security), a biblioteca jose, a interface (scripts/admin/app) e o logo/fontes do site.
# NÃO entra: chave privada, registro, senha ou qualquer arquivo da pasta administrativa — eles continuam em
# ~/.config/the-dark-beneath-access (ou TDB_ACCESS_HOME) e são lidos na hora.
#
# Precisa de: mksquashfs (squashfs-tools) e do runtime do AppImage (type2-runtime, runtime-x86_64), por padrão em
# JOGOS RTS/ASSETS_FONTE/ferramentas/runtime-x86_64 (ou RUNTIME=...). NODE=... troca o binário do Node.
set -euo pipefail

WEB="$(cd "$(dirname "$0")/../.." && pwd)"
SAIDA="${SAIDA:-$WEB/../builds/admin-licencas}"
RUNTIME="${RUNTIME:-$WEB/../../ASSETS_FONTE/ferramentas/runtime-x86_64}"
NODE="${NODE:-$(command -v node)}"
NOME="TDB-Licencas-x86_64"

[ -f "$RUNTIME" ] || { echo "Falta o runtime do AppImage em $RUNTIME" >&2; exit 1; }
command -v mksquashfs >/dev/null || { echo "Falta o mksquashfs (squashfs-tools)." >&2; exit 1; }
[ -x "$NODE" ] || { echo "Node não encontrado." >&2; exit 1; }
"$NODE" -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>22||(a===22&&b>=18)?0:1)' \
  || { echo "O Node precisa ser 22.18 ou mais novo (roda TypeScript direto)." >&2; exit 1; }
if ldd "$NODE" 2>/dev/null | grep -q "libnode"; then
  echo "Este Node depende de libnode.so; use um binário oficial (NODE=...)." >&2
  exit 1
fi

APPDIR="$(mktemp -d "${TMPDIR:-/tmp}/tdb-licencas.XXXXXX")/AppDir"
trap 'rm -rf "$(dirname "$APPDIR")"' EXIT
LIB="$APPDIR/usr/lib/tdb-licencas"
mkdir -p "$APPDIR/usr/bin" "$LIB/scripts/admin/app/recursos" "$LIB/shared/security" "$LIB/node_modules"

install -m 755 "$NODE" "$APPDIR/usr/bin/node"
cp "$WEB/shared/security/protocol.ts" "$LIB/shared/security/"
cp "$WEB/scripts/admin/core.ts" "$WEB/scripts/admin/access.ts" "$LIB/scripts/admin/"
cp "$WEB/scripts/admin/app/"{servidor.ts,pagina.html,app.js,app.css} "$LIB/scripts/admin/app/"
cp "$WEB/public/images/marca/logo-160.webp" "$LIB/scripts/admin/app/recursos/logo.webp"
cp "$WEB/node_modules/@fontsource/cinzel/files/cinzel-latin-600-normal.woff2" "$LIB/scripts/admin/app/recursos/cinzel.woff2"
cp "$WEB/node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2" "$LIB/scripts/admin/app/recursos/cormorant.woff2"
cp -r "$WEB/node_modules/jose" "$LIB/node_modules/"
printf '{ "name": "tdb-licencas", "private": true, "type": "module" }\n' > "$LIB/package.json"
# Licenças dos componentes de terceiros.
mkdir -p "$APPDIR/usr/share/licenses"
cp "$WEB/node_modules/jose/LICENSE.md" "$APPDIR/usr/share/licenses/jose-LICENSE.md" 2>/dev/null || true
cp "$WEB/node_modules/@fontsource/cinzel/LICENSE" "$APPDIR/usr/share/licenses/cinzel-OFL.txt" 2>/dev/null || true
cp "$WEB/node_modules/@fontsource/cormorant-garamond/LICENSE" "$APPDIR/usr/share/licenses/cormorant-OFL.txt" 2>/dev/null || true
for f in /usr/share/doc/nodejs/LICENSE /usr/share/licenses/nodejs/LICENSE "$(dirname "$NODE")/../share/doc/node/LICENSE"; do
  [ -f "$f" ] && { cp "$f" "$APPDIR/usr/share/licenses/node-LICENSE"; break; }
done

cat > "$APPDIR/AppRun" <<'APPRUN'
#!/bin/sh
# Sem argumentos: abre a interface no navegador. Com argumentos: a mesma linha de comando de "npm run access:*"
# (ex.: ./TDB-Licencas-x86_64.AppImage list).
HERE="$(dirname "$(readlink -f "$0")")"
LIB="$HERE/usr/lib/tdb-licencas"
export NODE_OPTIONS=""
if [ "$#" -gt 0 ]; then
  exec "$HERE/usr/bin/node" --disable-warning=ExperimentalWarning "$LIB/scripts/admin/access.ts" "$@"
fi
exec "$HERE/usr/bin/node" --disable-warning=ExperimentalWarning "$LIB/scripts/admin/app/servidor.ts"
APPRUN
chmod 755 "$APPDIR/AppRun"

cat > "$APPDIR/tdb-licencas.desktop" <<'DESKTOP'
[Desktop Entry]
Type=Application
Name=TDB Licenças
Comment=Gera e revoga as licenças do acesso antecipado do The Dark Beneath
Exec=AppRun
Icon=tdb-licencas
Terminal=false
Categories=Utility;
DESKTOP
python3 - "$WEB" "$APPDIR/tdb-licencas.png" <<'PY'
import sys
from pathlib import Path
from PIL import Image
web, out = Path(sys.argv[1]), sys.argv[2]
logo = Image.open(web / "public/favicon-192.png").convert("RGBA")
canvas = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
canvas.paste(logo.resize((240, 240), Image.LANCZOS), (8, 8))
canvas.save(out)
PY
ln -s tdb-licencas.png "$APPDIR/.DirIcon"

mkdir -p "$SAIDA"
mksquashfs "$APPDIR" "$SAIDA/$NOME.squashfs" -root-owned -noappend -comp gzip -quiet
cat "$RUNTIME" "$SAIDA/$NOME.squashfs" > "$SAIDA/$NOME.AppImage"
rm "$SAIDA/$NOME.squashfs"
chmod 755 "$SAIDA/$NOME.AppImage"
( cd "$SAIDA" && sha256sum "$NOME.AppImage" > "$NOME.AppImage.sha256" )
echo "AppImage: $SAIDA/$NOME.AppImage ($(du -h "$SAIDA/$NOME.AppImage" | cut -f1))"
cat "$SAIDA/$NOME.AppImage.sha256"
