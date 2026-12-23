"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("common");
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <p className="text-5xl font-bold text-muted-foreground mb-4">{t("oops")}</p>
      <h1 className="text-2xl font-semibold mb-2">{t("errorTitle")}</h1>
      <p className="text-muted-foreground mb-6 max-w-md">
        {t("errorDesc")}
      </p>
      <button
        onClick={reset}
        className="px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
      >
        {t("tryAgain")}
      </button>
    </div>
  );
}
