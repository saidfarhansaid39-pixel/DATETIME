import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { JsonLd } from "@/components/shared/json-ld";
import { FAQSection } from "@/components/shared/faq-section";
import { relatedToolsMap, type RelatedToolEntry } from "@/lib/related-tools";

interface ToolContentProps {
  locale: string;
  ns: string;
  toolKey: string;
}

export async function ToolContent({ locale, ns, toolKey }: ToolContentProps) {
  const t = await getTranslations({ locale, namespace: ns });
  const commonT = await getTranslations({ locale, namespace: "common" });

  const aboutKey = `${toolKey}About`;
  const howToKey = `${toolKey}HowTo`;
  const featuresKey = `${toolKey}Features`;

  if (!t.has(aboutKey) || !t.has(howToKey) || !t.has(featuresKey)) return null;

  let aboutText: string;
  let howToSteps: string[];
  let features: string[];
  try {
    aboutText = t(aboutKey);
    const rawHow = t.raw(howToKey);
    const rawFeatures = t.raw(featuresKey);
    howToSteps = Array.isArray(rawHow) ? rawHow.filter((v): v is string => typeof v === "string") : [];
    features = Array.isArray(rawFeatures) ? rawFeatures.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return null;
  }
  if (!aboutText || typeof aboutText !== "string") return null;

  const faqItems: { question: string; answer: string }[] = [];
  for (let i = 1; i <= 4; i++) {
    if (!t.has(`${toolKey}FAQ${i}Q`) || !t.has(`${toolKey}FAQ${i}A`)) break;
    try {
      faqItems.push({
        question: t(`${toolKey}FAQ${i}Q`),
        answer: t(`${toolKey}FAQ${i}A`),
      });
    } catch {
      break;
    }
  }

  const faqSchema = faqItems.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  } : null;

  const howToSchema = Array.isArray(howToSteps) && howToSteps.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: commonT("toolContent.headingHowTo"),
    step: howToSteps.map((step, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      text: step,
    })),
  } : null;

  const related = (relatedToolsMap[toolKey] || []) as RelatedToolEntry[];
  const relatedNs = [...new Set(related.map((r) => r.ns))].filter((n) => n !== ns);
  const relatedTs: Record<string, (key: string) => string> = {};
  for (const rns of relatedNs) {
    const rt = await getTranslations({ locale, namespace: rns });
    relatedTs[rns] = (key: string) => rt(key);
  }

  return (
    <>
      {faqSchema && <JsonLd data={faqSchema as Record<string, unknown>} />}
      {howToSchema && <JsonLd data={howToSchema as Record<string, unknown>} />}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div>
          <h2 className="text-2xl font-bold mb-3">{commonT("toolContent.headingAbout")}</h2>
          <p className="text-muted-foreground leading-relaxed">{aboutText}</p>
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-3">{commonT("toolContent.headingHowTo")}</h2>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
            {(Array.isArray(howToSteps) ? howToSteps : []).map((step, i) => (
              <li key={i} className="leading-relaxed">{step}</li>
            ))}
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-3">{commonT("toolContent.headingFeatures")}</h2>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            {(Array.isArray(features) ? features : []).map((feat, i) => (
              <li key={i} className="leading-relaxed">{feat}</li>
            ))}
          </ul>
        </div>
      </section>
      {faqItems.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <FAQSection items={faqItems} title={commonT("toolContent.faqHeading")} />
        </div>
      )}
      {related.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <h2 className="text-2xl font-bold mb-4">{commonT("toolContent.relatedHeading")}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r: RelatedToolEntry) => {
              const label = r.ns === ns ? t(r.toolKey) : relatedTs[r.ns]?.(r.toolKey);
              if (!label) return null;
              return (
                <Link
                  key={r.href}
                  href={r.href}
                  className="rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium hover:border-primary/30 hover:shadow-sm transition-all"
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
