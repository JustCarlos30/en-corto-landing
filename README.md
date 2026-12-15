# En Corto · landing

Sitio estático (Astro) de En Corto: la profesional trabaja en su app y en la web con un equipo de agentes, sus pacientes pagan con CoDi por WhatsApp y le llega «¡Ya cayó!» cuando el banco confirma.

Parte del monorepo [en-corto](https://github.com/JustCarlos30/en-corto) (submodule `landing/`).

```sh
pnpm install
pnpm dev        # http://localhost:4321
pnpm check      # lint + typecheck + build
```

Al mergear a `main`, `release.yml` construye `dist/` y lo publica en S3/CloudFront (environment `release-site`). El bucket y la distribución viven en [en-corto-infra](https://github.com/JustCarlos30/en-corto-infra) (stack `site`).

Variables de build (environment `release-site`, todas opcionales; sin valores en el repo): `SITE_URL`, `PUBLIC_PANEL_URL` (URL de la app web, p. ej. `https://<dominio-del-api>/app/`; con ella aparece «Entra a tu app»), `PUBLIC_REPO_URL`, `PUBLIC_AUTHOR` y `PUBLIC_PROOF_AMOUNT`, `PUBLIC_PROOF_FOLIO`, `PUBLIC_PROOF_DATE`, `PUBLIC_PROOF_CEP_URL` (banda de cobro real). La landing no enlaza a WhatsApp: ahí solo trabaja el paciente.
