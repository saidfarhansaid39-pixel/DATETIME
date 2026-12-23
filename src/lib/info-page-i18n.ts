import { getMessages } from "next-intl/server";
import type { InfoPageConfig } from "@/components/shared/info-page";

type Messages = { infoPages?: Record<string, unknown> };

export async function getLocalizedInfoConfig(locale: string, id: string, path: string): Promise<InfoPageConfig> {
  const messages = (await getMessages({ locale })) as Messages;
  const en = (await import("../../messages/en.json")).default as Messages;
  const page = messages?.infoPages?.[id] || en?.infoPages?.[id];
  if (!page || typeof page !== "object") throw new Error(`Missing infoPages.${id}`);
  return { path, ...(page as Omit<InfoPageConfig, "path">) };
}
