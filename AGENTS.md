# AGENTS.md · en-corto-landing

Guía para agentes de código y para quien se suma al repo. El producto, los diagramas de arquitectura y el estado general están en el repo padre: [JustCarlos30/en-corto](https://github.com/JustCarlos30/en-corto) (`README`, `AGENTS.md`, `docs/`). Aquí solo está lo que pasa dentro de este repo.

## Qué es este repo

El sitio público de En Corto: una sola página estática (Astro) con una simulación de la app, la historia del equipo y lo que el equipo nunca hace. Sin servidor ni base de datos; se publica como `dist/` en S3 y CloudFront, que crea [en-corto-infra](https://github.com/JustCarlos30/en-corto-infra) (stack `site`).

**En Corto** es una nueva forma de cobrar con CoDi: le cobra a toda la agenda de una profesional independiente en México que agenda y cobra por cita (consultorios, estudios, clases, servicios a domicilio…), cita por cita, y el pago aparta la cita. Ella pide y aprueba desde la app o la web; un equipo de agentes arma cada cobro y nada que toque a un cliente o a un cobro se ejecuta sin su «sí». Sus clientes no instalan nada: reciben su cita por WhatsApp y pagan con CoDi desde la app de su banco; el dinero va directo a la cuenta de ella. Solo cuando el banco confirma el pago, a ella le llega «¡Ya cayó!».

## Regla de oro

El modelo o un formulario **propone** → la profesional **aprueba** → el worker **ejecuta** → el servidor **verifica**. Un pago solo cuenta con el webhook firmado del proveedor (pey) **y** una consulta al proveedor que diga `PAID` con id, monto y tipo iguales. El api nunca escribe cobros. La landing no ejecuta nada de esto: solo lo cuenta, y lo que cuenta tiene que ser verdad.

## Invariantes de este repo (y qué los hace cumplir)

Este repo no tiene pruebas automáticas; lo que sigue se cumple por el código y se revisa en el PR.

| Invariante | Dónde vive |
| --- | --- |
| La banda de «cobro real» solo aparece con monto y folio reales, configurados por variables; nunca se inventa. Sin ellos, el hero dice que es una simulación con datos ficticios. | `src/site.ts` (`hasProof`) y `src/components/sections/Hero.astro`. |
| La landing no enlaza a WhatsApp: ahí solo trabaja el paciente. «Entra al panel» usa `PUBLIC_PANEL_URL` (o el panel de producción); «Descarga la app para Android» usa `PUBLIC_APP_DOWNLOAD_URL` (o el APK del último release). | `src/site.ts` (`panelHref`, `appHref`), `Header.astro`, `Built.astro`, `Close.astro`. |
| Lo que se promete coincide con el producto: nada de cobrar sin el «sí», contar una captura como pago ni escribirle a quien no dio permiso. | `src/components/sections/Never.astro`; los textos de `Story.astro` y de la simulación en `src/scripts/landing.js`. |
| La simulación usa solo clientes y montos ficticios; ningún dato real, teléfono o correo. | `src/scripts/landing.js`. |
| Sin secretos ni identificadores del despliegue: todo valor de producción entra por variables de build `PUBLIC_*`/`SITE_URL`. | `src/site.ts`, `.github/workflows/release.yml`. |

Lo que sí verifica el CI en cada PR: `pnpm lint`, `pnpm typecheck` (`astro check`), `pnpm build`, commitlint y gitleaks.

## Dónde mirar primero

| Si la tarea es… | Empieza en |
| --- | --- |
| Un texto o una sección | `src/components/sections/` (`Hero`, `Story`, `Never`, `Built`, `Close`) y `Header.astro` / `Footer.astro`. |
| El título, la descripción o los metadatos para buscadores | `src/site.ts` y `src/layouts/Base.astro`. |
| La simulación del hero o la historia animada | `src/scripts/landing.js`; los personajes, en `src/scripts/nube.js`. |
| Colores, tipografía o layout | `src/styles/landing.css`. |
| Un enlace opcional (app, repo, prueba de cobro) | Variables `PUBLIC_*` en `src/site.ts`. |
| Cómo se publica | `.github/workflows/release.yml` y `scripts/aws/publish-site.sh`. |

## Comandos

```sh
pnpm install --frozen-lockfile
pnpm setup:tools   # gitleaks en .tools/bin; sin él el hook pre-commit falla
pnpm dev           # Astro en el puerto 4173 (astro.config.mjs)
pnpm check         # lint + typecheck + build (lo que corre pr.yml)
pnpm build         # genera dist/
```

## Cómo se trabaja

- Nunca se commitea a `main`. Todo entra por PR desde una rama `feature|fix|chore|docs|refactor|test|ci|perf|build|hotfix/…` (`promotion.yml` rechaza cualquier otro prefijo).
- Commits convencionales en español con el asunto en minúsculas. commitlint **rechaza** cualquier trailer `Co-Authored-By` (hook local y CI); no lo agregues.
- Repo público: sin secretos, teléfonos, correos ni datos reales. Los montos, folios y nombres de la simulación son inventados.

## Vocabulario

Dilo como lo ve la profesional: «Por aprobar» (no «Planes»), «equipo» (no «asistente»), «¡Ya cayó!», «Van X de N», «Sin cobros todavía». El equipo: En Corto (la nube), La Agenda, El Recordatorio, Memoria, Quién es quién y El Banco (no es IA: solo cuenta lo que el banco confirma). Superficies que se mencionan: app y web para la profesional (Chat, Feed, Finanzas, Conectores, Apariencia, «Creación de contenido (próximamente)»); WhatsApp solo para el paciente. Los nombres y las caras de los personajes (`nube.js`) se comparten con el dashboard y la app móvil: no los cambies aquí solos.

## Lo retirado: no se reintroduce

- El código por WhatsApp y el flujo de la profesional por WhatsApp: no se menciona ni se enlaza como forma de usar el producto.
- El panel viejo y las sesiones por cookie. La entrada de la profesional es solo con Google, desde su app o la web.

## Trampas conocidas

- **Release al mergear.** Un merge a `main` que toque algo más que `.md` publica el sitio en producción (`release.yml`). Un cambio de docs no dispara nada.
- **`pnpm lint` solo revisa** `src/scripts`, `src/site.ts`, `src/pages/robots.txt.ts` y `astro.config.mjs`; no los `.astro` ni el CSS. Que pase no significa que el marcado esté bien: corre `pnpm check` y mira la página.
- **`release.yml` no corre lint ni typecheck**, solo `pnpm build`; dependen de que el PR los haya pasado.
- **Variables vacías = nada que mostrar.** Cada `PUBLIC_*` vacía oculta su pieza (excepto `PUBLIC_PANEL_URL` y `PUBLIC_APP_DOWNLOAD_URL`, que caen al panel de producción y al APK del último release); no pongas valores de ejemplo por defecto en el código.
- **Enlaces que dependen de otro repo.** «Ver el código» y «Cómo está construido» se arman con `PUBLIC_REPO_URL` (por omisión, `site.ts` apunta a un repositorio anterior) y una ruta `docs/guia/05-arquitectura.md` que hay que comprobar en el repo al que apunten. Si cambias el repo de destino, revisa esos enlaces.
- **Los textos son producto.** Si cambias el copy («Por aprobar», «¡Ya cayó!», lo que nunca hace el equipo), cambia también el dashboard y la app móvil para que digan lo mismo.
- **Sin dependencia del reloj.** El año del pie se calcula al construir; la simulación no debe depender de la fecha real. `?s` en la URL salta las esperas.
