// Datos del sitio en un solo lugar. Las variables PUBLIC_* se leen en build.
export const site = {
  name: "En Corto",
  title: "En Corto · Tu app y tu equipo de agentes para citas y cobros",
  description:
    "En Corto es tu app y tu web para citas y cobros: un equipo de agentes lleva tu agenda y tú apruebas. Tus pacientes pagan con CoDi por WhatsApp y te llega «¡Ya cayó!» cuando el banco confirma.",
  locale: "es_MX",
  themeColor: "#0e0f0c",
};

const env = (k: string) => (import.meta.env[k] ?? "").trim();

/** Repositorio público: «Ver el código» en cabecera, cierre y pie. */
export const repoUrl = (
  env("PUBLIC_REPO_URL") || "https://github.com/JustCarlos30/ya-cayo"
).replace(/\/$/, "");

/** Quién lo hizo (pie). Vacío = no se muestra. */
export const author = env("PUBLIC_AUTHOR");

/** App y web de En Corto (donde trabaja la profesional). Vacío = no se muestra «Entra a tu app». */
export const panelHref = env("PUBLIC_PANEL_URL");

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
