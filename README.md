# En Corto · landing

El sitio público de En Corto: la página que explica el producto y deja probarlo en una simulación. Es uno de los cinco repos de En Corto (Astro, sitio estático); el producto completo, los diagramas de arquitectura y el estado del proyecto están en el repo padre: [JustCarlos30/en-corto](https://github.com/JustCarlos30/en-corto) (`README`, `AGENTS.md` y `docs/`).

## Qué es En Corto

Una nueva forma de cobrar con CoDi: En Corto le cobra a toda la agenda de una profesional independiente que agenda y cobra por cita (consultorios, estudios, clases, servicios a domicilio…), cita por cita, y el pago aparta la cita. Ella pide y aprueba desde la app o la web; un equipo de agentes arma cada cobro y nada que toque a un cliente o a un cobro se ejecuta sin su «sí». Sus clientes no instalan nada: reciben su cita por WhatsApp y pagan con CoDi desde la app de su banco; el dinero va directo a la cuenta de ella. Solo cuando el banco confirma el pago, a ella le llega «¡Ya cayó!».

## Qué hace este repo

Es la puerta de entrada. Quien llega, en una sola página:

- **Prueba una simulación** de la app con clientes y montos ficticios («Pruébalo aquí»): la profesional le escribe a su equipo, aprueba, el cliente paga y llega «¡Ya cayó!».
- **Entiende la historia** de tu «sí» a su pago, contada por el equipo (En Corto, La Agenda, El Recordatorio, Memoria, Quién es quién y El Banco).
- **Lee lo que el equipo nunca hace**: adivinar a quién cobrar, cobrar sin su «sí», contar una captura como pago, escribirle a quien no dio permiso.
- **Ve cómo está hecho**: ella en su app Android y el panel web, su cliente en WhatsApp.
- **Entra o descarga**: «Entra al panel» siempre (por omisión, el panel de producción) y «Descarga la app para Android» (el APK del último release, o `PUBLIC_APP_DOWNLOAD_URL`).

No tiene servidor ni datos: es HTML, CSS y JavaScript estáticos. No enlaza a WhatsApp, porque ahí solo trabaja el paciente. Si hay un cobro real que mostrar, aparece una banda de prueba con monto y folio; si no, la página dice claramente que es una simulación.

```mermaid
flowchart LR
  visita(["Visitante"]) --> sitio
  subgraph este["este repo"]
    sitio["en-corto-landing<br/>sitio estático (Astro)"]
  end
  sitio -->|"Entra al panel"| web["en-corto-dashboard<br/>web de la profesional"]
  sitio -->|"Ver el código"| gh["GitHub"]
  infra["en-corto-infra<br/>bucket y CloudFront (stack site)"] -.->|"sirve el sitio"| sitio
```

## Para correrlo

Requiere Node 22 y pnpm 9.

```sh
pnpm install --frozen-lockfile
pnpm setup:tools   # gitleaks en .tools/bin (lo usa el hook pre-commit)
pnpm dev           # servidor de desarrollo de Astro (puerto 4173 según astro.config.mjs)
pnpm check         # lint + typecheck + build
```

| Comando | Qué hace |
| --- | --- |
| `pnpm build` · `pnpm preview` | Genera `dist/` y lo sirve para revisarlo. |
| `pnpm lint` | Biome sobre `src/scripts`, `src/site.ts`, `src/pages/robots.txt.ts` y `astro.config.mjs` (no revisa los `.astro` ni el CSS). |
| `pnpm typecheck` | `astro check`. |

Con `?s` en la URL la simulación del hero corre sin esperas, útil para revisarla rápido.

## Mapa de carpetas

| Ruta | Qué hay |
| --- | --- |
| `src/pages/` | `index.astro` (la página), `404.astro`, `robots.txt.ts`. |
| `src/components/sections/` | Las cinco secciones: `Hero` (simulación), `Story`, `Never`, `Built`, `Close`; además `Header` y `Footer` en `src/components/`. |
| `src/site.ts` | Datos del sitio en un solo lugar: textos para buscadores y variables `PUBLIC_*`. |
| `src/scripts/` | `landing.js` (la simulación y la historia) y `nube.js` (los personajes del equipo). |
| `src/styles/landing.css` | Estilos. |
| `public/` | Ícono, manifest y la imagen para compartir. |
| `scripts/aws/` | Publicación de `dist/` al bucket. |

## Configuración

Variables de build, todas opcionales y sin valores en el repo (se definen en el environment `release-site` de GitHub). Solo las `PUBLIC_*` y `SITE_URL` llegan al HTML.

| Variable | Qué hace |
| --- | --- |
| `SITE_URL` | URL pública: activa `canonical`, `og:url` absolutos y el sitemap. |
| `PUBLIC_PANEL_URL` | URL del panel web de la profesional («Entra al panel»). Vacía = `https://api.en-corto.com/app/`. |
| `PUBLIC_APP_DOWNLOAD_URL` | URL de descarga del APK de Android; con ella aparece «Descarga la app para Android». Vacía = el APK del último release de en-corto-mobile. |
| `PUBLIC_CONTACT_EMAIL` | Correo de contacto que muestran /privacidad y /terminos (el de asistencia en Google Auth Platform). Vacía = sin correo. |
| `PUBLIC_REPO_URL` | Repositorio que enlazan «Ver el código» y el pie. |
| `PUBLIC_AUTHOR` | Quién lo hizo (pie); vacío = no se muestra. |
| `PUBLIC_PROOF_AMOUNT`, `PUBLIC_PROOF_FOLIO`, `PUBLIC_PROOF_DATE`, `PUBLIC_PROOF_CEP_URL` | Banda de cobro real. Solo se muestra con monto **y** folio reales; nunca se inventa. |

Para publicar a mano se usan además `SITE_BUCKET` y `SITE_DISTRIBUTION_ID` (outputs del stack `site` de infra), más `AWS_ROLE_ARN` y `AWS_REGION` en CI.

## Qué pasa al mergear a `main`

`release.yml` (ignora los cambios que solo tocan `.md`, o se lanza a mano):

1. Construye el sitio con `pnpm build` y las variables del environment `release-site`. A diferencia de los PR, aquí no corren lint ni typecheck: eso lo hizo `pr.yml`.
2. Asume un rol de AWS por OIDC (credenciales temporales) y ejecuta `scripts/aws/publish-site.sh`: sube `dist/` al bucket (assets con hash un año; el HTML cinco minutos) e invalida la caché de CloudFront.

Eso **publica a producción**. El bucket y la distribución los crea [en-corto-infra](https://github.com/JustCarlos30/en-corto-infra) (stack `site`).

## Estado y documentación

- Para agentes de código y quien se suma al repo: [`AGENTS.md`](AGENTS.md).
- No hay `docs/` propio: la visión del producto y la arquitectura están en el repo padre.
- La simulación usa datos ficticios. Todavía no se ha verificado un pago real con pey de punta a punta; mientras no haya un cobro real, no se muestra la banda de prueba.
