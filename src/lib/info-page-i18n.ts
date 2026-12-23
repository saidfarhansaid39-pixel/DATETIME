import { getMessages } from "next-intl/server";
import type { InfoPageConfig } from "@/components/shared/info-page";

export async function getLocalizedInfoConfig(locale: string, id: string, path: string): Promise<InfoPageConfig> {
  const messages = await getMessages({ locale }) as any;
  const en = (await import("../../messages/en.json")).default as any;
  const page = messages?.infoPages?.[id] || en?.infoPages?.[id];
  if (!page) throw new Error(`Missing infoPages.${id}`);
  return { path, ...page } as InfoPageConfig;
}
