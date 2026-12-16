#!/usr/bin/env bash
# Publica la landing estática (dist/) en su bucket y renueva la
# caché de CloudFront. Los assets con hash (_astro/) se cachean un año; el HTML
# y los demás archivos, cinco minutos. Se sube primero lo nuevo y al final se
# borran los assets viejos, para no servir páginas a medias.
set -euo pipefail
cd "$(dirname "$0")/../.."
: "${SITE_BUCKET:?Falta SITE_BUCKET (output bucket del stack site)}"
: "${SITE_DISTRIBUTION_ID:?Falta SITE_DISTRIBUTION_ID (output distribution_id)}"
[[ "$SITE_BUCKET" =~ ^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$ ]] || { echo "SITE_BUCKET inválido" >&2; exit 1; }
[[ "$SITE_DISTRIBUTION_ID" =~ ^[A-Z0-9]{8,20}$ ]] || { echo "SITE_DISTRIBUTION_ID inválido" >&2; exit 1; }
dist=dist
[[ -f "$dist/index.html" ]] || { echo "Falta $dist/index.html: corre pnpm build" >&2; exit 1; }

target="s3://$SITE_BUCKET"
aws s3 sync "$dist/_astro" "$target/_astro" --only-show-errors \
  --cache-control "public,max-age=31536000,immutable"
# CloudFront sirve el bucket sin reescritura: /privacidad no llega a privacidad/index.html.
# Cada página en carpeta se sube también sin extensión (objeto «privacidad», text/html)
# y se excluye del --delete para que no se borre entre una pasada y otra.
pages=()
while IFS= read -r f; do pages+=("${f%/index.html}"); done < <(cd "$dist" && find . -mindepth 2 -name index.html -not -path "./_astro/*" | sed 's|^\./||' | sort)
excludes=(--exclude "_astro/*")
for p in "${pages[@]}"; do excludes+=(--exclude "$p"); done
aws s3 sync "$dist" "$target" --only-show-errors --delete "${excludes[@]}" \
  --cache-control "public,max-age=300"
for p in "${pages[@]}"; do
  aws s3 cp "$dist/$p/index.html" "$target/$p" --only-show-errors \
    --content-type "text/html; charset=utf-8" --cache-control "public,max-age=300"
done
aws s3 sync "$dist/_astro" "$target/_astro" --only-show-errors --delete \
  --cache-control "public,max-age=31536000,immutable"
aws cloudfront create-invalidation --distribution-id "$SITE_DISTRIBUTION_ID" \
  --paths "/*" --query 'Invalidation.Id' --output text
