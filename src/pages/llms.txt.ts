// llms.txt: resumen en texto plano para asistentes de IA (ChatGPT, Perplexity,
// Gemini, Claude). Se arma en cada build con los mismos datos del sitio, así
// que nunca queda desactualizado respecto de la página.
import type { APIRoute } from "astro";
import site from "../data/site.json";
import seo from "../data/seo.json";
import reviewsData from "../data/montblanc.reviews.json";

const clean = (text = "") => text.replace(/\s*\n\s*/g, " ").trim();

export const GET: APIRoute = ({ site: siteUrl }) => {
  const url = siteUrl?.href ?? seo.canonical;
  const reviews = reviewsData.reviews ?? [];
  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  const lines = [
    `# ${seo.organization.name}`,
    "",
    `> ${seo.description}`,
    "",
    `Clínica dental en ${seo.organization.address.addressLocality}, Región de ${seo.organization.address.addressRegion}, Chile. ${clean(site.about.description)}`,
    "",
    "## Datos de contacto",
    "",
    `- Dirección: ${site.contact.address}`,
    `- Teléfono y WhatsApp: ${seo.organization.phone}`,
    `- Urgencias dentales: ${site.contact.emergency}`,
    `- Agendar por WhatsApp: ${site.contact.whatsapp}`,
    `- Horario: ${clean(site.contact.hours)}`,
    `- Mapa: ${seo.organization.hasMap}`,
    `- Sitio web: ${url}`,
    ...seo.social.map((profile) => `- Red social: ${profile}`),
    "",
    "## Profesionales",
    "",
    ...site.about.doctors.map(
      (doctor) =>
        `- ${doctor.name}: ${doctor.badge}. ${doctor.bullets.join(" ")} Experiencia: ${doctor.experienceYears} años.`
    ),
    "",
    "## Tratamientos",
    "",
    ...site.services.items
      .filter((service) => service.tag)
      .map((service) => `- ${service.tag}: ${[service.description, service.detail].filter(Boolean).join(" ")}`),
    "",
    "## Convenios y previsión",
    "",
    `- ${site.partners.text}`,
    `- Convenios: ${site.partners.items.map((partner) => partner.name).join(", ")}.`,
    "",
    "## Preguntas frecuentes",
    "",
    ...site.faq.items.flatMap((item) => [`### ${item.question}`, "", item.answer, ""]),
    "## Opiniones de pacientes",
    "",
    `Calificación promedio de ${average.toFixed(1)} de 5 en ${reviews.length} reseñas de Google publicadas en el sitio.`,
    "",
    "---",
    "",
    `Sitio desarrollado por ${seo.developer.name} (${seo.developer.url}).`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
