import { activeMarkets } from "@/i18n/locale-registry";

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "TimeDate",
    url: "https://timedate.online",
    logo: "https://timedate.online/icons/icon-512.svg",
    description:
      "World clock, timezone converter, astronomy tools, weather, holidays, and calculators — all in one place.",
    foundingDate: "2026",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "support",
      email: "support@timedate.online",
    },
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function faqSchema(questions: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: q.answer,
      },
    })),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "TimeDate",
    alternateName: "TimeDate",
    url: "https://timedate.online",
    inLanguage: activeMarkets.map((m) => m.htmlLang),
    description: "World clock, timezone converter, astronomy tools, weather, holidays, and calculators.",
  };
}
