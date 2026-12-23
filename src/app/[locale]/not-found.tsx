import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("common");
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <p className="text-6xl font-bold text-muted-foreground mb-4">404</p>
      <h1 className="text-2xl font-semibold mb-2">{t("notFoundTitle")}</h1>
      <p className="text-muted-foreground mb-6">{t("notFoundDesc")}</p>
      <Link
        href="/"
        className="px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
      >
        {t("goHome")}
      </Link>
    </div>
  );
}
