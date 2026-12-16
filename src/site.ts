// Datos del sitio en un solo lugar. Las variables PUBLIC_* se leen en build.
export const site = {
  name: "En Corto",
  title: "En Corto · Cobra tus citas con CoDi",
  description:
    "Cobra cada cita con CoDi. Tu equipo de agentes arma los cobros en tu app y tú apruebas cada uno. Tus clientes reciben su cita por WhatsApp y pagan desde la app de su banco. Te avisa ¡Ya cayó! solo cuando el banco confirma.",
  locale: "es_MX",
  themeColor: "#0e0f0c",
};

const env = (k: string) => (import.meta.env[k] ?? "").trim();

/** Repositorio público: «Ver el código» en cabecera, cierre y pie. */
export const repoUrl = (
  env("PUBLIC_REPO_URL") || "https://github.com/JustCarlos30/en-corto"
).replace(/\/$/, "");

/** Quién lo hizo (pie). Vacío = no se muestra. */
export const author = env("PUBLIC_AUTHOR");

/**
 * Lleva `entrar=1` para que el panel sepa que viene de la landing y abra el
 * login (sin él, un visitante nuevo del panel se manda a la landing). Respeta
 * la query y el hash que ya tenga la URL.
 */
function withEntrar(href: string): string {
  try {
    const url = new URL(href);
    url.searchParams.set("entrar", "1");
    return url.toString();
  } catch {
    const [path, hash] = href.split("#", 2);
    const sep = path.includes("?") ? "&" : "?";
    return `${path}${sep}entrar=1${hash === undefined ? "" : `#${hash}`}`;
  }
}

/** Panel web de la profesional («Entra al panel»). Sin variable, el panel de producción. */
export const panelHref = withEntrar(
  env("PUBLIC_PANEL_URL") || "https://api.en-corto.com/app/",
);

/** Descarga de la app para Android (APK). Sin variable, el APK del último release. */
export const appHref =
  env("PUBLIC_APP_DOWNLOAD_URL") ||
  "https://github.com/JustCarlos30/en-corto-mobile/releases/latest/download/en-corto.apk";

/** «Pruébalo» siempre lleva a la simulación dentro de la página. */
export const tryHref = "#pruebalo";

/**
 * Prueba de un cobro real (banda «El primer ¡Ya cayó! de verdad»). Solo se muestra con
 * monto y folio reales: nunca se inventa. El enlace al CEP es opcional.
 */
export const proof = {
  amount: env("PUBLIC_PROOF_AMOUNT"),
  folio: env("PUBLIC_PROOF_FOLIO"),
  date: env("PUBLIC_PROOF_DATE"),
  cepUrl: env("PUBLIC_PROOF_CEP_URL"),
};
export const hasProof = Boolean(proof.amount && proof.folio);

/** Correo de contacto de privacidad y términos (PUBLIC_CONTACT_EMAIL; el mismo de asistencia en Google Auth Platform). */
export const contactEmail = env("PUBLIC_CONTACT_EMAIL");
