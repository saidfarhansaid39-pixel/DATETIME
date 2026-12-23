import type { City, Country, Timezone } from "./types";
import type { AstronomyData } from "./astronomy";
import type { HolidayData } from "@/data/holidays";

export interface SEOTextBlock {
  heading: string;
  paragraphs: string[];
}

export interface FAQItem {
  question: string;
  answer: string;
}

type Lang = "en" | "fr" | "ar" | "es" | "de" | "it" | "pt" | "ja";

function langOf(locale?: string): Lang {
  const base = (locale || "en").toLowerCase().split("-")[0];
  if (base === "fr" || base === "ar" || base === "es" || base === "de" || base === "it" || base === "pt" || base === "ja") return base;
  return "en";
}

function latDir(lat: number, locale?: string): string {
  const l = langOf(locale);
  const ns = lat >= 0
    ? ({ en: "N", fr: "N", ar: "شمالًا", es: "N", de: "N", it: "N", pt: "N", ja: "北緯" } as const)[l]
    : ({ en: "S", fr: "S", ar: "جنوبًا", es: "S", de: "S", it: "S", pt: "S", ja: "南緯" } as const)[l];
  return l === "ja" ? `${ns}${Math.abs(lat).toFixed(2)}°` : `${Math.abs(lat).toFixed(2)}°${ns}`;
}

function lngDir(lng: number, locale?: string): string {
  const l = langOf(locale);
  const ew = lng >= 0
    ? ({ en: "E", fr: "E", ar: "شرقًا", es: "E", de: "O", it: "E", pt: "L", ja: "東経" } as const)[l]
    : ({ en: "W", fr: "O", ar: "غربًا", es: "O", de: "W", it: "O", pt: "O", ja: "西経" } as const)[l];
  return l === "ja" ? `${ew}${Math.abs(lng).toFixed(2)}°` : `${Math.abs(lng).toFixed(2)}°${ew}`;
}

function fmtOffset(offset: string): string {
  if (!offset) return "+00:00";
  const cleaned = offset.replace(/^UTC/, "");
  if (/^[+-]/.test(cleaned) || cleaned === "00:00") return cleaned;
  return `+${cleaned}`;
}

const T = {
  en: {
    about: (city: string) => `About ${city}`,
    p1: (city: string, country: string, region: string, lat: string, lng: string, elev: string, tz: string) =>
      `${city} is a city in ${country}, located in the ${region} region at ${lat}, ${lng}. It has an elevation of ${elev} above sea level and follows the ${tz} timezone.`,
    p2tz: (city: string, abbr: string, offset: string, dst: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city} observes ${abbr} (UTC${offset}), ${dst} Today, sunrise in ${city} is at ${sunrise} and sunset at ${sunset}, providing approximately ${dayLen} hours of daylight.`,
    p2no: (city: string, tz: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city} follows the ${tz} timezone. Today, sunrise is at ${sunrise} and sunset at ${sunset}, providing approximately ${dayLen} hours of daylight.`,
    dstYes: "and does observe daylight saving time.",
    dstNo: "and does not observe daylight saving time.",
    p3diff: (pop: string, city: string, tz: string, capitalTz: string) =>
      `With a population of approximately ${pop}, ${city} follows ${tz}, which differs from the capital city's ${capitalTz} timezone.`,
    p3same: (pop: string, city: string, tz: string) =>
      `With a population of approximately ${pop}, ${city} follows the ${tz} timezone.`,
    p4: (city: string) =>
      `For accurate and up-to-date information about ${city}, including current local time, weather forecasts, sunrise and sunset times, moon phases, holidays, and timezone details, explore the tools and resources on this page.`,
    elevM: (m: number) => `${m}m`,
    elevApprox: "approximately 0m",
  },
  fr: {
    about: (city: string) => `À propos de ${city}`,
    p1: (city: string, country: string, region: string, lat: string, lng: string, elev: string, tz: string) =>
      `${city} est une ville de ${country}, située dans la région ${region} à ${lat}, ${lng}. Son altitude est de ${elev} au-dessus du niveau de la mer et elle suit le fuseau horaire ${tz}.`,
    p2tz: (city: string, abbr: string, offset: string, dst: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city} observe ${abbr} (UTC${offset}), ${dst} Aujourd’hui, le lever du soleil à ${city} est à ${sunrise} et le coucher à ${sunset}, pour environ ${dayLen} heures de lumière du jour.`,
    p2no: (city: string, tz: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city} suit le fuseau horaire ${tz}. Aujourd’hui, le lever du soleil est à ${sunrise} et le coucher à ${sunset}, pour environ ${dayLen} heures de lumière du jour.`,
    dstYes: "et applique l’heure d’été.",
    dstNo: "et n’applique pas l’heure d’été.",
    p3diff: (pop: string, city: string, tz: string, capitalTz: string) =>
      `Avec une population d’environ ${pop} habitants, ${city} suit ${tz}, ce qui diffère du fuseau horaire de la capitale (${capitalTz}).`,
    p3same: (pop: string, city: string, tz: string) =>
      `Avec une population d’environ ${pop} habitants, ${city} suit le fuseau horaire ${tz}.`,
    p4: (city: string) =>
      `Pour des informations précises et à jour sur ${city}, y compris l’heure locale actuelle, la météo, les heures de lever et de coucher du soleil, les phases de la lune, les jours fériés et les détails du fuseau horaire, explorez les outils et ressources de cette page.`,
    elevM: (m: number) => `${m} m`,
    elevApprox: "environ 0 m",
  },
  ar: {
    about: (city: string) => `حول ${city}`,
    p1: (city: string, country: string, region: string, lat: string, lng: string, elev: string, tz: string) =>
      `${city} مدينة في ${country}، تقع في منطقة ${region} عند ${lat}، ${lng}. يبلغ ارتفاعها ${elev} فوق مستوى سطح البحر وتتبع المنطقة الزمنية ${tz}.`,
    p2tz: (city: string, abbr: string, offset: string, dst: string, sunrise: string, sunset: string, dayLen: string) =>
      `تعتمد ${city} توقيت ${abbr} (UTC${offset})، ${dst} اليوم، يشرق الشمس في ${city} عند ${sunrise} ويغرب عند ${sunset}، مع ما يقارب ${dayLen} من ضوء النهار.`,
    p2no: (city: string, tz: string, sunrise: string, sunset: string, dayLen: string) =>
      `تتبع ${city} المنطقة الزمنية ${tz}. اليوم، يشرق الشمس عند ${sunrise} ويغرب عند ${sunset}، مع ما يقارب ${dayLen} من ضوء النهار.`,
    dstYes: "وتطبّق التوقيت الصيفي.",
    dstNo: "ولا تطبّق التوقيت الصيفي.",
    p3diff: (pop: string, city: string, tz: string, capitalTz: string) =>
      `يبلغ عدد سكان ${city} حوالي ${pop}، وتتبع ${tz}، وهو ما يختلف عن المنطقة الزمنية للعاصمة (${capitalTz}).`,
    p3same: (pop: string, city: string, tz: string) =>
      `يبلغ عدد سكان ${city} حوالي ${pop}، وتتبع المنطقة الزمنية ${tz}.`,
    p4: (city: string) =>
      `للحصول على معلومات دقيقة ومحدّثة حول ${city}، بما في ذلك الوقت المحلي الحالي والطقس ومواعيد الشروق والغروب وأطوار القمر والعطل الرسمية وتفاصيل المنطقة الزمنية، استكشف الأدوات والموارد في هذه الصفحة.`,
    elevM: (m: number) => `${m} م`,
    elevApprox: "حوالي 0 م",
  },
  es: {
    about: (city: string) => `Acerca de ${city}`,
    p1: (city: string, country: string, region: string, lat: string, lng: string, elev: string, tz: string) =>
      `${city} es una ciudad de ${country}, ubicada en la región de ${region} en ${lat}, ${lng}. Tiene una elevación de ${elev} sobre el nivel del mar y sigue la zona horaria ${tz}.`,
    p2tz: (city: string, abbr: string, offset: string, dst: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city} observa ${abbr} (UTC${offset}), ${dst} Hoy, el amanecer en ${city} es a las ${sunrise} y el atardecer a las ${sunset}, con aproximadamente ${dayLen} horas de luz diurna.`,
    p2no: (city: string, tz: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city} sigue la zona horaria ${tz}. Hoy, el amanecer es a las ${sunrise} y el atardecer a las ${sunset}, con aproximadamente ${dayLen} horas de luz diurna.`,
    dstYes: "y aplica el horario de verano.",
    dstNo: "y no aplica el horario de verano.",
    p3diff: (pop: string, city: string, tz: string, capitalTz: string) =>
      `Con una población aproximada de ${pop}, ${city} sigue ${tz}, que difiere de la zona horaria de la capital (${capitalTz}).`,
    p3same: (pop: string, city: string, tz: string) =>
      `Con una población aproximada de ${pop}, ${city} sigue la zona horaria ${tz}.`,
    p4: (city: string) =>
      `Para obtener información precisa y actualizada sobre ${city}, incluida la hora local actual, el clima, las horas de salida y puesta del sol, las fases lunares, los días festivos y los detalles de la zona horaria, explora las herramientas y recursos de esta página.`,
    elevM: (m: number) => `${m} m`,
    elevApprox: "aproximadamente 0 m",
  },
  de: {
    about: (city: string) => `Über ${city}`,
    p1: (city: string, country: string, region: string, lat: string, lng: string, elev: string, tz: string) =>
      `${city} ist eine Stadt in ${country} in der Region ${region} bei ${lat}, ${lng}. Sie liegt auf ${elev} über dem Meeresspiegel und folgt der Zeitzone ${tz}.`,
    p2tz: (city: string, abbr: string, offset: string, dst: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city} verwendet ${abbr} (UTC${offset}), ${dst} Heute geht die Sonne in ${city} um ${sunrise} auf und um ${sunset} unter, mit etwa ${dayLen} Stunden Tageslicht.`,
    p2no: (city: string, tz: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city} folgt der Zeitzone ${tz}. Heute geht die Sonne um ${sunrise} auf und um ${sunset} unter, mit etwa ${dayLen} Stunden Tageslicht.`,
    dstYes: "und beachtet die Sommerzeit.",
    dstNo: "und beachtet keine Sommerzeit.",
    p3diff: (pop: string, city: string, tz: string, capitalTz: string) =>
      `Mit einer Bevölkerung von etwa ${pop} folgt ${city} ${tz}, was sich von der Zeitzone der Hauptstadt (${capitalTz}) unterscheidet.`,
    p3same: (pop: string, city: string, tz: string) =>
      `Mit einer Bevölkerung von etwa ${pop} folgt ${city} der Zeitzone ${tz}.`,
    p4: (city: string) =>
      `Für genaue und aktuelle Informationen zu ${city}, einschließlich aktueller Ortszeit, Wettervorhersage, Sonnenauf- und -untergangszeiten, Mondphasen, Feiertagen und Zeitzonendetails, nutzen Sie die Tools und Ressourcen auf dieser Seite.`,
    elevM: (m: number) => `${m} m`,
    elevApprox: "etwa 0 m",
  },
  it: {
    about: (city: string) => `Informazioni su ${city}`,
    p1: (city: string, country: string, region: string, lat: string, lng: string, elev: string, tz: string) =>
      `${city} è una città in ${country}, situata nella regione ${region} a ${lat}, ${lng}. Ha un'altitudine di ${elev} sul livello del mare e segue il fuso orario ${tz}.`,
    p2tz: (city: string, abbr: string, offset: string, dst: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city} osserva ${abbr} (UTC${offset}), ${dst} Oggi l'alba a ${city} è alle ${sunrise} e il tramonto alle ${sunset}, con circa ${dayLen} ore di luce diurna.`,
    p2no: (city: string, tz: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city} segue il fuso orario ${tz}. Oggi l'alba è alle ${sunrise} e il tramonto alle ${sunset}, con circa ${dayLen} ore di luce diurna.`,
    dstYes: "e osserva l'ora legale.",
    dstNo: "e non osserva l'ora legale.",
    p3diff: (pop: string, city: string, tz: string, capitalTz: string) =>
      `Con una popolazione di circa ${pop}, ${city} segue ${tz}, che differisce dal fuso orario della capitale (${capitalTz}).`,
    p3same: (pop: string, city: string, tz: string) =>
      `Con una popolazione di circa ${pop}, ${city} segue il fuso orario ${tz}.`,
    p4: (city: string) =>
      `Per informazioni accurate e aggiornate su ${city}, inclusi ora locale attuale, meteo, orari di alba e tramonto, fasi lunari, festività e dettagli sul fuso orario, esplora gli strumenti e le risorse di questa pagina.`,
    elevM: (m: number) => `${m} m`,
    elevApprox: "circa 0 m",
  },
  pt: {
    about: (city: string) => `Sobre ${city}`,
    p1: (city: string, country: string, region: string, lat: string, lng: string, elev: string, tz: string) =>
      `${city} é uma cidade em ${country}, localizada na região de ${region} em ${lat}, ${lng}. Tem uma elevação de ${elev} acima do nível do mar e segue o fuso horário ${tz}.`,
    p2tz: (city: string, abbr: string, offset: string, dst: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city} observa ${abbr} (UTC${offset}), ${dst} Hoje, o nascer do sol em ${city} é às ${sunrise} e o pôr do sol às ${sunset}, com cerca de ${dayLen} horas de luz do dia.`,
    p2no: (city: string, tz: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city} segue o fuso horário ${tz}. Hoje, o nascer do sol é às ${sunrise} e o pôr do sol às ${sunset}, com cerca de ${dayLen} horas de luz do dia.`,
    dstYes: "e adota o horário de verão.",
    dstNo: "e não adota o horário de verão.",
    p3diff: (pop: string, city: string, tz: string, capitalTz: string) =>
      `Com uma população de aproximadamente ${pop}, ${city} segue ${tz}, que difere do fuso horário da capital (${capitalTz}).`,
    p3same: (pop: string, city: string, tz: string) =>
      `Com uma população de aproximadamente ${pop}, ${city} segue o fuso horário ${tz}.`,
    p4: (city: string) =>
      `Para informações precisas e atualizadas sobre ${city}, incluindo hora local atual, previsão do tempo, horários de nascer e pôr do sol, fases da lua, feriados e detalhes do fuso horário, explore as ferramentas e recursos desta página.`,
    elevM: (m: number) => `${m} m`,
    elevApprox: "aproximadamente 0 m",
  },
  ja: {
    about: (city: string) => `${city}について`,
    p1: (city: string, country: string, region: string, lat: string, lng: string, elev: string, tz: string) =>
      `${city}は${country}の都市で、${region}地域の${lat}・${lng}に位置しています。標高は海抜${elev}で、タイムゾーンは${tz}です。`,
    p2tz: (city: string, abbr: string, offset: string, dst: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city}は${abbr}（UTC${offset}）を採用しており、${dst} 本日の${city}の日の出は${sunrise}、日の入りは${sunset}で、日照時間は約${dayLen}です。`,
    p2no: (city: string, tz: string, sunrise: string, sunset: string, dayLen: string) =>
      `${city}はタイムゾーン${tz}に従っています。本日の日の出は${sunrise}、日の入りは${sunset}で、日照時間は約${dayLen}です。`,
    dstYes: "夏時間を採用しています。",
    dstNo: "夏時間は採用していません。",
    p3diff: (pop: string, city: string, tz: string, capitalTz: string) =>
      `人口は約${pop}人で、${city}は${tz}に従っています（首都のタイムゾーン${capitalTz}とは異なります）。`,
    p3same: (pop: string, city: string, tz: string) =>
      `人口は約${pop}人で、${city}はタイムゾーン${tz}に従っています。`,
    p4: (city: string) =>
      `${city}の現在の現地時刻、天気予報、日の出・日の入り時刻、月の満ち欠け、祝日、タイムゾーンの詳細など、正確で最新の情報については、このページのツールとリソースをご利用ください。`,
    elevM: (m: number) => `${m}m`,
    elevApprox: "約0m",
  },
} as const;

const FAQ = {
  en: {
    qTz: (c: string) => `What timezone is ${c} in?`,
    aTz: (c: string, name: string, abbr: string, off: string) => `${c} is in the ${name} timezone (${abbr}, UTC${off}).`,
    qPop: (c: string) => `What is the population of ${c}?`,
    aPop: (c: string, pop: string) => `${c} has a population of approximately ${pop} people.`,
    qDst: (c: string) => `Does ${c} observe daylight saving time?`,
    aDstYes: (c: string) => `Yes, ${c} observes daylight saving time. Clocks are adjusted forward in spring and back in autumn.`,
    aDstNo: (c: string) => `No, ${c} does not observe daylight saving time. The time remains consistent year-round.`,
    qElev: (c: string) => `What is the elevation of ${c}?`,
    aElev: (c: string, m: number) => `${c} has an elevation of ${m}m above sea level.`,
    qSunrise: (c: string) => `When does the sun rise in ${c} today?`,
    aSunrise: (c: string, t: string) => `Today, sunrise in ${c} is at ${t}.`,
    qSunset: (c: string) => `When does the sun set in ${c} today?`,
    aSunset: (c: string, t: string) => `Today, sunset in ${c} is at ${t}.`,
    qUtc: (c: string) => `What is the UTC offset of ${c}?`,
    aUtc: (c: string, off: string, abbr: string) => `${c} has a UTC offset of UTC${off} (${abbr}).`,
    qCountry: (c: string) => `What country is ${c} in?`,
    aCountry: (c: string, country: string, capital: string) => `${c} is located in ${country}. The capital of ${country} is ${capital}.`,
    qDay: (c: string) => `How many hours of daylight does ${c} get today?`,
    aDay: (c: string, len: string) => `Today, ${c} receives approximately ${len} of daylight.`,
    qMoon: (c: string) => `What phase is the moon in ${c} today?`,
    aMoon: (c: string, phase: string, ill: number) => `The moon in ${c} is currently in the ${phase} phase with ${ill}% illumination.`,
    qHol: (c: string) => `What holidays are coming up in ${c}?`,
    aHol1: (c: string, list: string) => `An upcoming holiday in ${c} is ${list}.`,
    aHolMany: (c: string, list: string) => `Upcoming holidays in ${c} include ${list}.`,
    qRegion: (c: string) => `What region is ${c} located in?`,
    aRegion: (c: string, r: string) => `${c} is located in the ${r} region.`,
    qWeather: (c: string) => `What is the weather like in ${c}?`,
    aWeather: (c: string) => `Check the weather page for ${c} for current conditions and forecast.`,
    qTools: (c: string) => `What tools are available for ${c}?`,
    aTools: (c: string) => `For ${c}, you can check current local time, weather forecasts, sunrise and sunset times, moon phases and astronomy data, or use the meeting planner and time converter tools.`,
    qCapital: (c: string, country: string) => `Is ${c} the capital of ${country}?`,
    aCapitalYes: (c: string, country: string) => `Yes, ${c} is the capital of ${country}.`,
    aCapitalNo: (c: string, country: string, capital: string) => `No, ${c} is not the capital of ${country}. The capital is ${capital}.`,
  },
  fr: {
    qTz: (c: string) => `Dans quel fuseau horaire se trouve ${c} ?`,
    aTz: (c: string, name: string, abbr: string, off: string) => `${c} se trouve dans le fuseau horaire ${name} (${abbr}, UTC${off}).`,
    qPop: (c: string) => `Quelle est la population de ${c} ?`,
    aPop: (c: string, pop: string) => `${c} compte environ ${pop} habitants.`,
    qDst: (c: string) => `${c} applique-t-elle l’heure d’été ?`,
    aDstYes: (c: string) => `Oui, ${c} applique l’heure d’été. Les horloges avancent au printemps et reculent en automne.`,
    aDstNo: (c: string) => `Non, ${c} n’applique pas l’heure d’été. L’heure reste la même toute l’année.`,
    qElev: (c: string) => `Quelle est l’altitude de ${c} ?`,
    aElev: (c: string, m: number) => `${c} se situe à ${m} m au-dessus du niveau de la mer.`,
    qSunrise: (c: string) => `À quelle heure le soleil se lève-t-il à ${c} aujourd’hui ?`,
    aSunrise: (c: string, t: string) => `Aujourd’hui, le lever du soleil à ${c} est à ${t}.`,
    qSunset: (c: string) => `À quelle heure le soleil se couche-t-il à ${c} aujourd’hui ?`,
    aSunset: (c: string, t: string) => `Aujourd’hui, le coucher du soleil à ${c} est à ${t}.`,
    qUtc: (c: string) => `Quel est le décalage UTC de ${c} ?`,
    aUtc: (c: string, off: string, abbr: string) => `${c} a un décalage UTC de UTC${off} (${abbr}).`,
    qCountry: (c: string) => `Dans quel pays se trouve ${c} ?`,
    aCountry: (c: string, country: string, capital: string) => `${c} se trouve en ${country}. La capitale de ${country} est ${capital}.`,
    qDay: (c: string) => `Combien d’heures de lumière du jour ${c} reçoit-elle aujourd’hui ?`,
    aDay: (c: string, len: string) => `Aujourd’hui, ${c} reçoit environ ${len} de lumière du jour.`,
    qMoon: (c: string) => `Quelle est la phase de la lune à ${c} aujourd’hui ?`,
    aMoon: (c: string, phase: string, ill: number) => `La lune à ${c} est actuellement en phase ${phase} avec ${ill} % d’illumination.`,
    qHol: (c: string) => `Quels jours fériés arrivent à ${c} ?`,
    aHol1: (c: string, list: string) => `Un jour férié à venir à ${c} est ${list}.`,
    aHolMany: (c: string, list: string) => `Les prochains jours fériés à ${c} incluent ${list}.`,
    qRegion: (c: string) => `Dans quelle région se trouve ${c} ?`,
    aRegion: (c: string, r: string) => `${c} se trouve dans la région ${r}.`,
    qWeather: (c: string) => `Quel temps fait-il à ${c} ?`,
    aWeather: (c: string) => `Consultez la page météo de ${c} pour les conditions actuelles et les prévisions.`,
    qTools: (c: string) => `Quels outils sont disponibles pour ${c} ?`,
    aTools: (c: string) => `Pour ${c}, vous pouvez consulter l’heure locale actuelle, la météo, les heures de lever/coucher du soleil, les phases de la lune et les données astronomiques, ou utiliser le planificateur de réunion et le convertisseur de fuseaux horaires.`,
    qCapital: (c: string, country: string) => `${c} est-elle la capitale de ${country} ?`,
    aCapitalYes: (c: string, country: string) => `Oui, ${c} est la capitale de ${country}.`,
    aCapitalNo: (c: string, country: string, capital: string) => `Non, ${c} n’est pas la capitale de ${country}. La capitale est ${capital}.`,
  },
  ar: {
    qTz: (c: string) => `ما هي المنطقة الزمنية في ${c}؟`,
    aTz: (c: string, name: string, abbr: string, off: string) => `تقع ${c} في المنطقة الزمنية ${name} (${abbr}، UTC${off}).`,
    qPop: (c: string) => `ما عدد سكان ${c}؟`,
    aPop: (c: string, pop: string) => `يبلغ عدد سكان ${c} حوالي ${pop} نسمة.`,
    qDst: (c: string) => `هل تطبق ${c} التوقيت الصيفي؟`,
    aDstYes: (c: string) => `نعم، تطبق ${c} التوقيت الصيفي. يتم تقديم الساعة في الربيع وتأخيرها في الخريف.`,
    aDstNo: (c: string) => `لا، لا تطبق ${c} التوقيت الصيفي. يبقى الوقت ثابتًا طوال العام.`,
    qElev: (c: string) => `ما ارتفاع ${c}؟`,
    aElev: (c: string, m: number) => `يبلغ ارتفاع ${c} ${m} مترًا فوق مستوى سطح البحر.`,
    qSunrise: (c: string) => `متى يشرق الشمس في ${c} اليوم؟`,
    aSunrise: (c: string, t: string) => `اليوم، يشرق الشمس في ${c} عند ${t}.`,
    qSunset: (c: string) => `متى يغرب الشمس في ${c} اليوم؟`,
    aSunset: (c: string, t: string) => `اليوم، يغرب الشمس في ${c} عند ${t}.`,
    qUtc: (c: string) => `ما فارق UTC في ${c}؟`,
    aUtc: (c: string, off: string, abbr: string) => `فارق UTC في ${c} هو UTC${off} (${abbr}).`,
    qCountry: (c: string) => `في أي دولة تقع ${c}؟`,
    aCountry: (c: string, country: string, capital: string) => `تقع ${c} في ${country}. عاصمة ${country} هي ${capital}.`,
    qDay: (c: string) => `كم ساعة من ضوء النهار في ${c} اليوم؟`,
    aDay: (c: string, len: string) => `اليوم، تحصل ${c} على ما يقارب ${len} من ضوء النهار.`,
    qMoon: (c: string) => `ما طور القمر في ${c} اليوم؟`,
    aMoon: (c: string, phase: string, ill: number) => `طور القمر الحالي في ${c} هو ${phase} بنسبة إضاءة ${ill}%.`,
    qHol: (c: string) => `ما هي العطل القادمة في ${c}؟`,
    aHol1: (c: string, list: string) => `العطلة القادمة في ${c} هي ${list}.`,
    aHolMany: (c: string, list: string) => `تشمل العطل القادمة في ${c}: ${list}.`,
    qRegion: (c: string) => `في أي منطقة تقع ${c}؟`,
    aRegion: (c: string, r: string) => `تقع ${c} في منطقة ${r}.`,
    qWeather: (c: string) => `كيف الطقس في ${c}؟`,
    aWeather: (c: string) => `اطّلع على صفحة الطقس الخاصة بـ ${c} لمعرفة الأحوال الحالية والتوقعات.`,
    qTools: (c: string) => `ما الأدوات المتاحة لـ ${c}؟`,
    aTools: (c: string) => `بالنسبة لـ ${c}، يمكنك التحقق من الوقت المحلي الحالي، وتوقعات الطقس، ومواقيت الشروق والغروب، وأطوار القمر وبيانات الفلك، أو استخدام مخطط الاجتماعات ومحوّل الوقت.`,
    qCapital: (c: string, country: string) => `هل ${c} هي عاصمة ${country}؟`,
    aCapitalYes: (c: string, country: string) => `نعم، ${c} هي عاصمة ${country}.`,
    aCapitalNo: (c: string, country: string, capital: string) => `لا، ${c} ليست عاصمة ${country}. العاصمة هي ${capital}.`,
  },
  es: {
    qTz: (c: string) => `¿En qué zona horaria está ${c}?`,
    aTz: (c: string, name: string, abbr: string, off: string) => `${c} está en la zona horaria ${name} (${abbr}, UTC${off}).`,
    qPop: (c: string) => `¿Cuál es la población de ${c}?`,
    aPop: (c: string, pop: string) => `${c} tiene una población aproximada de ${pop} personas.`,
    qDst: (c: string) => `¿${c} observa el horario de verano?`,
    aDstYes: (c: string) => `Sí, ${c} observa el horario de verano. Los relojes se adelantan en primavera y se atrasan en otoño.`,
    aDstNo: (c: string) => `No, ${c} no observa el horario de verano. La hora se mantiene constante todo el año.`,
    qElev: (c: string) => `¿Cuál es la elevación de ${c}?`,
    aElev: (c: string, m: number) => `${c} tiene una elevación de ${m} m sobre el nivel del mar.`,
    qSunrise: (c: string) => `¿A qué hora amanece en ${c} hoy?`,
    aSunrise: (c: string, t: string) => `Hoy, el amanecer en ${c} es a las ${t}.`,
    qSunset: (c: string) => `¿A qué hora atardece en ${c} hoy?`,
    aSunset: (c: string, t: string) => `Hoy, el atardecer en ${c} es a las ${t}.`,
    qUtc: (c: string) => `¿Cuál es la diferencia UTC de ${c}?`,
    aUtc: (c: string, off: string, abbr: string) => `${c} tiene una diferencia UTC de UTC${off} (${abbr}).`,
    qCountry: (c: string) => `¿En qué país está ${c}?`,
    aCountry: (c: string, country: string, capital: string) => `${c} se encuentra en ${country}. La capital de ${country} es ${capital}.`,
    qDay: (c: string) => `¿Cuántas horas de luz diurna tiene ${c} hoy?`,
    aDay: (c: string, len: string) => `Hoy, ${c} recibe aproximadamente ${len} de luz diurna.`,
    qMoon: (c: string) => `¿En qué fase está la luna en ${c} hoy?`,
    aMoon: (c: string, phase: string, ill: number) => `La luna en ${c} está actualmente en fase ${phase} con ${ill}% de iluminación.`,
    qHol: (c: string) => `¿Qué festivos se aproximan en ${c}?`,
    aHol1: (c: string, list: string) => `Un próximo festivo en ${c} es ${list}.`,
    aHolMany: (c: string, list: string) => `Los próximos festivos en ${c} incluyen ${list}.`,
    qRegion: (c: string) => `¿En qué región se encuentra ${c}?`,
    aRegion: (c: string, r: string) => `${c} se encuentra en la región de ${r}.`,
    qWeather: (c: string) => `¿Cómo es el clima en ${c}?`,
    aWeather: (c: string) => `Consulta la página del tiempo de ${c} para ver las condiciones actuales y el pronóstico.`,
    qTools: (c: string) => `¿Qué herramientas están disponibles para ${c}?`,
    aTools: (c: string) => `Para ${c}, puedes consultar la hora local actual, el pronóstico del tiempo, las horas de salida y puesta del sol, las fases lunares y datos astronómicos, o usar el planificador de reuniones y el conversor de zonas horarias.`,
    qCapital: (c: string, country: string) => `¿Es ${c} la capital de ${country}?`,
    aCapitalYes: (c: string, country: string) => `Sí, ${c} es la capital de ${country}.`,
    aCapitalNo: (c: string, country: string, capital: string) => `No, ${c} no es la capital de ${country}. La capital es ${capital}.`,
  },
  de: {
    qTz: (c: string) => `In welcher Zeitzone liegt ${c}?`,
    aTz: (c: string, name: string, abbr: string, off: string) => `${c} liegt in der Zeitzone ${name} (${abbr}, UTC${off}).`,
    qPop: (c: string) => `Wie viele Einwohner hat ${c}?`,
    aPop: (c: string, pop: string) => `${c} hat etwa ${pop} Einwohner.`,
    qDst: (c: string) => `Gilt in ${c} die Sommerzeit?`,
    aDstYes: (c: string) => `Ja, in ${c} gilt die Sommerzeit. Die Uhren werden im Frühjahr vor- und im Herbst zurückgestellt.`,
    aDstNo: (c: string) => `Nein, in ${c} gilt keine Sommerzeit. Die Zeit bleibt das ganze Jahr gleich.`,
    qElev: (c: string) => `Wie hoch liegt ${c}?`,
    aElev: (c: string, m: number) => `${c} liegt ${m} m über dem Meeresspiegel.`,
    qSunrise: (c: string) => `Wann geht heute in ${c} die Sonne auf?`,
    aSunrise: (c: string, t: string) => `Heute geht die Sonne in ${c} um ${t} auf.`,
    qSunset: (c: string) => `Wann geht heute in ${c} die Sonne unter?`,
    aSunset: (c: string, t: string) => `Heute geht die Sonne in ${c} um ${t} unter.`,
    qUtc: (c: string) => `Wie groß ist der UTC-Versatz von ${c}?`,
    aUtc: (c: string, off: string, abbr: string) => `${c} hat einen UTC-Versatz von UTC${off} (${abbr}).`,
    qCountry: (c: string) => `In welchem Land liegt ${c}?`,
    aCountry: (c: string, country: string, capital: string) => `${c} liegt in ${country}. Die Hauptstadt von ${country} ist ${capital}.`,
    qDay: (c: string) => `Wie viele Stunden Tageslicht hat ${c} heute?`,
    aDay: (c: string, len: string) => `Heute hat ${c} etwa ${len} Tageslicht.`,
    qMoon: (c: string) => `Welche Mondphase hat ${c} heute?`,
    aMoon: (c: string, phase: string, ill: number) => `Der Mond in ${c} befindet sich derzeit in der Phase ${phase} mit ${ill}% Beleuchtung.`,
    qHol: (c: string) => `Welche Feiertage stehen in ${c} bevor?`,
    aHol1: (c: string, list: string) => `Ein bevorstehender Feiertag in ${c} ist ${list}.`,
    aHolMany: (c: string, list: string) => `Bevorstehende Feiertage in ${c} sind unter anderem ${list}.`,
    qRegion: (c: string) => `In welcher Region liegt ${c}?`,
    aRegion: (c: string, r: string) => `${c} liegt in der Region ${r}.`,
    qWeather: (c: string) => `Wie ist das Wetter in ${c}?`,
    aWeather: (c: string) => `Auf der Wetterseite für ${c} findest du aktuelle Bedingungen und die Vorhersage.`,
    qTools: (c: string) => `Welche Tools gibt es für ${c}?`,
    aTools: (c: string) => `Für ${c} kannst du die aktuelle Ortszeit, Wettervorhersagen, Sonnenauf- und -untergangszeiten, Mondphasen und astronomische Daten prüfen oder den Meeting-Planer und Zeitzonen-Konverter nutzen.`,
    qCapital: (c: string, country: string) => `Ist ${c} die Hauptstadt von ${country}?`,
    aCapitalYes: (c: string, country: string) => `Ja, ${c} ist die Hauptstadt von ${country}.`,
    aCapitalNo: (c: string, country: string, capital: string) => `Nein, ${c} ist nicht die Hauptstadt von ${country}. Die Hauptstadt ist ${capital}.`,
  },
  it: {
    qTz: (c: string) => `In quale fuso orario si trova ${c}?`,
    aTz: (c: string, name: string, abbr: string, off: string) => `${c} si trova nel fuso orario ${name} (${abbr}, UTC${off}).`,
    qPop: (c: string) => `Qual è la popolazione di ${c}?`,
    aPop: (c: string, pop: string) => `${c} ha una popolazione di circa ${pop} abitanti.`,
    qDst: (c: string) => `${c} osserva l'ora legale?`,
    aDstYes: (c: string) => `Sì, ${c} osserva l'ora legale. Gli orologi vengono spostati avanti in primavera e indietro in autunno.`,
    aDstNo: (c: string) => `No, ${c} non osserva l'ora legale. L'ora rimane costante tutto l'anno.`,
    qElev: (c: string) => `Qual è l'altitudine di ${c}?`,
    aElev: (c: string, m: number) => `${c} ha un'altitudine di ${m} m sul livello del mare.`,
    qSunrise: (c: string) => `A che ora sorge il sole a ${c} oggi?`,
    aSunrise: (c: string, t: string) => `Oggi l'alba a ${c} è alle ${t}.`,
    qSunset: (c: string) => `A che ora tramonta il sole a ${c} oggi?`,
    aSunset: (c: string, t: string) => `Oggi il tramonto a ${c} è alle ${t}.`,
    qUtc: (c: string) => `Qual è lo scostamento UTC di ${c}?`,
    aUtc: (c: string, off: string, abbr: string) => `${c} ha uno scostamento UTC di UTC${off} (${abbr}).`,
    qCountry: (c: string) => `In quale paese si trova ${c}?`,
    aCountry: (c: string, country: string, capital: string) => `${c} si trova in ${country}. La capitale di ${country} è ${capital}.`,
    qDay: (c: string) => `Quante ore di luce diurna ha ${c} oggi?`,
    aDay: (c: string, len: string) => `Oggi ${c} riceve circa ${len} di luce diurna.`,
    qMoon: (c: string) => `In quale fase è la luna a ${c} oggi?`,
    aMoon: (c: string, phase: string, ill: number) => `La luna a ${c} è attualmente nella fase ${phase} con illuminazione al ${ill}%.`,
    qHol: (c: string) => `Quali festività sono in arrivo a ${c}?`,
    aHol1: (c: string, list: string) => `Una festività in arrivo a ${c} è ${list}.`,
    aHolMany: (c: string, list: string) => `Le prossime festività a ${c} includono ${list}.`,
    qRegion: (c: string) => `In quale regione si trova ${c}?`,
    aRegion: (c: string, r: string) => `${c} si trova nella regione ${r}.`,
    qWeather: (c: string) => `Com'è il tempo a ${c}?`,
    aWeather: (c: string) => `Consulta la pagina meteo di ${c} per le condizioni attuali e le previsioni.`,
    qTools: (c: string) => `Quali strumenti sono disponibili per ${c}?`,
    aTools: (c: string) => `Per ${c} puoi controllare l'ora locale attuale, le previsioni meteo, gli orari di alba e tramonto, le fasi lunari e i dati astronomici, oppure usare il pianificatore di riunioni e il convertitore di fusi orari.`,
    qCapital: (c: string, country: string) => `${c} è la capitale di ${country}?`,
    aCapitalYes: (c: string, country: string) => `Sì, ${c} è la capitale di ${country}.`,
    aCapitalNo: (c: string, country: string, capital: string) => `No, ${c} non è la capitale di ${country}. La capitale è ${capital}.`,
  },
  pt: {
    qTz: (c: string) => `Em que fuso horário fica ${c}?`,
    aTz: (c: string, name: string, abbr: string, off: string) => `${c} está no fuso horário ${name} (${abbr}, UTC${off}).`,
    qPop: (c: string) => `Qual é a população de ${c}?`,
    aPop: (c: string, pop: string) => `${c} tem uma população de aproximadamente ${pop} pessoas.`,
    qDst: (c: string) => `${c} adota o horário de verão?`,
    aDstYes: (c: string) => `Sim, ${c} adota o horário de verão. Os relógios são adiantados na primavera e atrasados no outono.`,
    aDstNo: (c: string) => `Não, ${c} não adota o horário de verão. O horário permanece o mesmo durante todo o ano.`,
    qElev: (c: string) => `Qual é a altitude de ${c}?`,
    aElev: (c: string, m: number) => `${c} tem altitude de ${m} m acima do nível do mar.`,
    qSunrise: (c: string) => `A que horas o sol nasce em ${c} hoje?`,
    aSunrise: (c: string, t: string) => `Hoje, o nascer do sol em ${c} é às ${t}.`,
    qSunset: (c: string) => `A que horas o sol se põe em ${c} hoje?`,
    aSunset: (c: string, t: string) => `Hoje, o pôr do sol em ${c} é às ${t}.`,
    qUtc: (c: string) => `Qual é o deslocamento UTC de ${c}?`,
    aUtc: (c: string, off: string, abbr: string) => `${c} tem um deslocamento UTC de UTC${off} (${abbr}).`,
    qCountry: (c: string) => `Em que país fica ${c}?`,
    aCountry: (c: string, country: string, capital: string) => `${c} fica em ${country}. A capital de ${country} é ${capital}.`,
    qDay: (c: string) => `Quantas horas de luz do dia ${c} tem hoje?`,
    aDay: (c: string, len: string) => `Hoje, ${c} recebe cerca de ${len} de luz do dia.`,
    qMoon: (c: string) => `Em que fase está a lua em ${c} hoje?`,
    aMoon: (c: string, phase: string, ill: number) => `A lua em ${c} está atualmente na fase ${phase} com ${ill}% de iluminação.`,
    qHol: (c: string) => `Quais feriados estão chegando em ${c}?`,
    aHol1: (c: string, list: string) => `Um feriado próximo em ${c} é ${list}.`,
    aHolMany: (c: string, list: string) => `Os próximos feriados em ${c} incluem ${list}.`,
    qRegion: (c: string) => `Em que região fica ${c}?`,
    aRegion: (c: string, r: string) => `${c} fica na região de ${r}.`,
    qWeather: (c: string) => `Como está o tempo em ${c}?`,
    aWeather: (c: string) => `Consulte a página de clima de ${c} para as condições atuais e a previsão.`,
    qTools: (c: string) => `Quais ferramentas estão disponíveis para ${c}?`,
    aTools: (c: string) => `Para ${c}, você pode verificar a hora local atual, previsão do tempo, horários de nascer e pôr do sol, fases da lua e dados astronômicos, ou usar o planejador de reuniões e o conversor de fuso horário.`,
    qCapital: (c: string, country: string) => `${c} é a capital de ${country}?`,
    aCapitalYes: (c: string, country: string) => `Sim, ${c} é a capital de ${country}.`,
    aCapitalNo: (c: string, country: string, capital: string) => `Não, ${c} não é a capital de ${country}. A capital é ${capital}.`,
  },
  ja: {
    qTz: (c: string) => `${c}のタイムゾーンは何ですか？`,
    aTz: (c: string, name: string, abbr: string, off: string) => `${c}は${name}タイムゾーン（${abbr}、UTC${off}）にあります。`,
    qPop: (c: string) => `${c}の人口はどのくらいですか？`,
    aPop: (c: string, pop: string) => `${c}の人口は約${pop}人です。`,
    qDst: (c: string) => `${c}では夏時間が実施されますか？`,
    aDstYes: (c: string) => `はい、${c}では夏時間が実施されます。春に時計を進め、秋に戻します。`,
    aDstNo: (c: string) => `いいえ、${c}では夏時間は実施されていません。年間を通して時刻は一定です。`,
    qElev: (c: string) => `${c}の標高はどのくらいですか？`,
    aElev: (c: string, m: number) => `${c}の標高は海抜${m}mです。`,
    qSunrise: (c: string) => `${c}の今日の日の出は何時ですか？`,
    aSunrise: (c: string, t: string) => `本日の${c}の日の出は${t}です。`,
    qSunset: (c: string) => `${c}の今日の日の入りは何時ですか？`,
    aSunset: (c: string, t: string) => `本日の${c}の日の入りは${t}です。`,
    qUtc: (c: string) => `${c}のUTCオフセットは何ですか？`,
    aUtc: (c: string, off: string, abbr: string) => `${c}のUTCオフセットはUTC${off}（${abbr}）です。`,
    qCountry: (c: string) => `${c}はどの国にありますか？`,
    aCountry: (c: string, country: string, capital: string) => `${c}は${country}にあります。${country}の首都は${capital}です。`,
    qDay: (c: string) => `${c}の今日の日照時間はどのくらいですか？`,
    aDay: (c: string, len: string) => `本日の${c}の日照時間は約${len}です。`,
    qMoon: (c: string) => `${c}の今日の月の満ち欠けは何ですか？`,
    aMoon: (c: string, phase: string, ill: number) => `${c}の現在の月相は${phase}で、照明率は${ill}%です。`,
    qHol: (c: string) => `${c}の今後の祝日は何ですか？`,
    aHol1: (c: string, list: string) => `${c}の今後の祝日は${list}です。`,
    aHolMany: (c: string, list: string) => `${c}の今後の祝日には${list}などがあります。`,
    qRegion: (c: string) => `${c}はどの地域にありますか？`,
    aRegion: (c: string, r: string) => `${c}は${r}地域にあります。`,
    qWeather: (c: string) => `${c}の天気はどうですか？`,
    aWeather: (c: string) => `${c}の天気ページで現在の状況と予報をご確認ください。`,
    qTools: (c: string) => `${c}で利用できるツールは何ですか？`,
    aTools: (c: string) => `${c}では、現在の現地時刻、天気予報、日の出・日の入り時刻、月の満ち欠けや天文データの確認、会議プランナーやタイムゾーン変換ツールの利用ができます。`,
    qCapital: (c: string, country: string) => `${c}は${country}の首都ですか？`,
    aCapitalYes: (c: string, country: string) => `はい、${c}は${country}の首都です。`,
    aCapitalNo: (c: string, country: string, capital: string) => `いいえ、${c}は${country}の首都ではありません。首都は${capital}です。`,
  },
} as const;

function tfaq(locale?: string) { return FAQ[langOf(locale)]; }

export function generateAboutSection(
  city: City,
  country: Country | undefined,
  tz: Timezone | undefined,
  astronomy: AstronomyData | undefined,
  locale?: string
): SEOTextBlock {
  const l = langOf(locale);
  const t = T[l];
  const paragraphs: string[] = [];
  const countryName = country?.name ?? city.countryName;
  const region = city.region ?? country?.subregion ?? "region";
  const elev = city.elevation != null ? t.elevM(city.elevation) : t.elevApprox;

  paragraphs.push(t.p1(city.name, countryName, region, latDir(city.lat, locale), lngDir(city.lng, locale), elev, city.timezone));

  const sunrise = astronomy?.sunrise || "—";
  const sunset = astronomy?.sunset || "—";
  const dayLen = astronomy?.dayLength || "—";
  if (tz) {
    paragraphs.push(t.p2tz(city.name, tz.abbreviation, fmtOffset(tz.offset), tz.hasDST ? t.dstYes : t.dstNo, sunrise, sunset, dayLen));
  } else {
    paragraphs.push(t.p2no(city.name, city.timezone, sunrise, sunset, dayLen));
  }

  const pop = city.population.toLocaleString(locale || "en");
  const capitalTZ = country?.timezones?.[0];
  if (country && capitalTZ && city.timezone !== capitalTZ) {
    paragraphs.push(t.p3diff(pop, city.name, city.timezone, capitalTZ));
  } else {
    paragraphs.push(t.p3same(pop, city.name, city.timezone));
  }

  paragraphs.push(t.p4(city.name));

  return { heading: t.about(city.name), paragraphs };
}

export function generateFAQs(
  city: City,
  country: Country | undefined,
  tz: Timezone | undefined,
  astronomy: AstronomyData | undefined,
  holidays: HolidayData[],
  locale?: string
): FAQItem[] {
  const q = tfaq(locale);
  const candidates: FAQItem[] = [];
  const region = city.region ?? country?.subregion;

  if (tz) {
    candidates.push({ question: q.qTz(city.name), answer: q.aTz(city.name, tz.name, tz.abbreviation, fmtOffset(tz.offset)) });
  }

  candidates.push({ question: q.qPop(city.name), answer: q.aPop(city.name, city.population.toLocaleString(locale || "en")) });

  if (tz) {
    candidates.push({ question: q.qDst(city.name), answer: tz.hasDST ? q.aDstYes(city.name) : q.aDstNo(city.name) });
  }

  if (city.elevation != null) {
    candidates.push({ question: q.qElev(city.name), answer: q.aElev(city.name, city.elevation) });
  }

  if (astronomy?.sunrise) {
    candidates.push({ question: q.qSunrise(city.name), answer: q.aSunrise(city.name, astronomy.sunrise) });
  }

  if (astronomy?.sunset) {
    candidates.push({ question: q.qSunset(city.name), answer: q.aSunset(city.name, astronomy.sunset) });
  }

  if (tz) {
    candidates.push({ question: q.qUtc(city.name), answer: q.aUtc(city.name, fmtOffset(tz.offset), tz.abbreviation) });
  }

  if (country) {
    candidates.push({ question: q.qCountry(city.name), answer: q.aCountry(city.name, country.name, country.capital) });
  }

  if (astronomy?.dayLength) {
    candidates.push({ question: q.qDay(city.name), answer: q.aDay(city.name, astronomy.dayLength) });
  }

  if (astronomy) {
    candidates.push({ question: q.qMoon(city.name), answer: q.aMoon(city.name, astronomy.moonPhase, astronomy.moonIllumination) });
  }

  const cityHolidays = holidays.filter((h) => h.countries.includes(city.countryCode));
  if (cityHolidays.length > 0) {
    const upcoming = cityHolidays.slice(0, 3);
    const formatted = upcoming.map((h) => `${h.name} (${h.date})`).join(", ");
    candidates.push({
      question: q.qHol(city.name),
      answer: upcoming.length === 1 ? q.aHol1(city.name, formatted) : q.aHolMany(city.name, formatted),
    });
  }

  if (region) {
    candidates.push({ question: q.qRegion(city.name), answer: q.aRegion(city.name, region) });
  }

  candidates.push({ question: q.qWeather(city.name), answer: q.aWeather(city.name) });
  candidates.push({ question: q.qTools(city.name), answer: q.aTools(city.name) });

  if (country) {
    const isCapital = country.capital.toLowerCase() === city.name.toLowerCase();
    candidates.push({
      question: q.qCapital(city.name, country.name),
      answer: isCapital ? q.aCapitalYes(city.name, country.name) : q.aCapitalNo(city.name, country.name, country.capital),
    });
  }

  const count = Math.min(candidates.length, 7);
  return candidates.slice(0, count);
}

export function generateDescription(
  city: City,
  countryName: string,
  tz: Timezone | undefined,
  locale?: string
): string {
  const l = langOf(locale);
  const tzSegment = tz ? `${tz.name} (${tz.abbreviation}, UTC${fmtOffset(tz.offset)})` : city.timezone;
  const pop = city.population.toLocaleString(locale || "en");
  const templates: Record<Lang, string> = {
    en: `Discover ${city.name}, ${countryName} — population ${pop}, timezone ${tzSegment}. Get current local time, weather, sunrise/sunset, moon phases, and holiday information.`,
    fr: `Découvrez ${city.name}, ${countryName} — population ${pop}, fuseau horaire ${tzSegment}. Consultez l'heure locale actuelle, la météo, le lever/coucher du soleil, les phases de la lune et les jours fériés.`,
    ar: `اكتشف ${city.name}، ${countryName} — عدد السكان ${pop}، المنطقة الزمنية ${tzSegment}. احصل على الوقت المحلي الحالي والطقس وأوقات الشروق والغروب وأطوار القمر ومعلومات العطل.`,
    es: `Descubre ${city.name}, ${countryName} — población ${pop}, zona horaria ${tzSegment}. Consulta la hora local actual, el clima, el amanecer/atardecer, las fases lunares y los festivos.`,
    de: `Entdecken Sie ${city.name}, ${countryName} — Bevölkerung ${pop}, Zeitzone ${tzSegment}. Erhalten Sie aktuelle Ortszeit, Wetter, Sonnenauf-/untergang, Mondphasen und Feiertagsinformationen.`,
    it: `Scopri ${city.name}, ${countryName} — popolazione ${pop}, fuso orario ${tzSegment}. Ottieni ora locale attuale, meteo, alba/tramonto, fasi lunari e informazioni sulle festività.`,
    pt: `Descubra ${city.name}, ${countryName} — população ${pop}, fuso horário ${tzSegment}. Veja hora local atual, clima, nascer/pôr do sol, fases da lua e feriados.`,
    ja: `${city.name}（${countryName}）をチェック — 人口${pop}、タイムゾーン${tzSegment}。現在の現地時刻、天気、日の出・日の入り、月の満ち欠け、祝日情報を確認できます。`,
  };
  const desc = templates[l];
  if (desc.length <= 160) return desc;
  return desc.slice(0, 157) + "...";
}
