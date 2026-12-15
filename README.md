# En Corto · landing

Sitio estático (Astro) de En Corto: la profesional trabaja en su app y en la web con un equipo de agentes, sus pacientes pagan con CoDi por WhatsApp y le llega «¡Ya cayó!» cuando el banco confirma.

Parte del monorepo [en-corto](https://github.com/JustCarlos30/en-corto) (submodule `landing/`).

```sh
pnpm install
pnpm dev        # http://localhost:4321
pnpm check      # lint + typecheck + build
```

Al mergear a `main`, `release.yml` construye `dist/` y lo publica en S3/CloudFront (environment `release-site`). El bucket y la distribución viven en [en-corto-infra](https://github.com/JustCarlos30/en-corto-infra) (stack `site`).
