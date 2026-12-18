export interface Country {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  timezones: string[];
  languages: string[];
  capital: string;
  currency: string;
  phoneCode: string;
  region: string;
  subregion: string;
}

export interface City {
  slug: string;
  name: string;
  countryCode: string;
  countryName: string;
  timezone: string;
  lat: number;
  lng: number;
  population: number;
  elevation?: number;
  region?: string;
}

export interface Timezone {
  id: string;
  name: string;
  abbreviation: string;
  offset: string;
  offsetMinutes: number;
  hasDST: boolean;
  dstAbbreviation?: string;
  dstOffset?: string;
  dstOffsetMinutes?: number;
}

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  direction: "ltr" | "rtl";
  speakers: number;
}

export interface Holiday {
  date: string;
  name: string;
  localName: string;
  countryCode: string;
  type: "public" | "bank" | "observance" | "other";
}

export interface CalculatorTool {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  path: string;
}

export interface ConverterTool {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  path: string;
}

export interface ToolCardData {
  id: string;
  title: string;
  description: string;
  icon: string;
  href: string;
  category: string;
}
