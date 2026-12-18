export interface RelatedToolEntry {
  toolKey: string;
  ns: string;
  href: string;
}

export const relatedToolsMap: Record<string, RelatedToolEntry[]> = {
  worldClock: [
    { toolKey: "timezoneConverter", ns: "time", href: "/time/timezone-converter" },
    { toolKey: "meetingPlanner", ns: "time", href: "/time/meeting-planner" },
    { toolKey: "sunriseSunset", ns: "astronomy", href: "/astronomy/sunrise-sunset" },
    { toolKey: "durationCalculator", ns: "date", href: "/date/duration-calculator" },
  ],
  timezoneConverter: [
    { toolKey: "worldClock", ns: "time", href: "/time/world-clock" },
    { toolKey: "meetingPlanner", ns: "time", href: "/time/meeting-planner" },
    { toolKey: "durationCalculator", ns: "date", href: "/date/duration-calculator" },
    { toolKey: "businessDays", ns: "date", href: "/date/business-days" },
  ],
  meetingPlanner: [
    { toolKey: "worldClock", ns: "time", href: "/time/world-clock" },
    { toolKey: "timezoneConverter", ns: "time", href: "/time/timezone-converter" },
    { toolKey: "durationCalculator", ns: "date", href: "/date/duration-calculator" },
    { toolKey: "ageCalculator", ns: "date", href: "/date/age-calculator" },
  ],
  durationCalculator: [
    { toolKey: "ageCalculator", ns: "date", href: "/date/age-calculator" },
    { toolKey: "businessDays", ns: "date", href: "/date/business-days" },
    { toolKey: "worldClock", ns: "time", href: "/time/world-clock" },
    { toolKey: "timezoneConverter", ns: "time", href: "/time/timezone-converter" },
  ],
  ageCalculator: [
    { toolKey: "durationCalculator", ns: "date", href: "/date/duration-calculator" },
    { toolKey: "businessDays", ns: "date", href: "/date/business-days" },
    { toolKey: "worldClock", ns: "time", href: "/time/world-clock" },
  ],
  businessDays: [
    { toolKey: "durationCalculator", ns: "date", href: "/date/duration-calculator" },
    { toolKey: "ageCalculator", ns: "date", href: "/date/age-calculator" },
    { toolKey: "timezoneConverter", ns: "time", href: "/time/timezone-converter" },
    { toolKey: "meetingPlanner", ns: "time", href: "/time/meeting-planner" },
  ],
  unit: [
    { toolKey: "currency", ns: "converters", href: "/converters/currency" },
    { toolKey: "temperature", ns: "converters", href: "/converters/temperature" },
    { toolKey: "durationCalculator", ns: "date", href: "/date/duration-calculator" },
  ],
  currency: [
    { toolKey: "unit", ns: "converters", href: "/converters/unit" },
    { toolKey: "temperature", ns: "converters", href: "/converters/temperature" },
    { toolKey: "worldClock", ns: "time", href: "/time/world-clock" },
  ],
  temperature: [
    { toolKey: "unit", ns: "converters", href: "/converters/unit" },
    { toolKey: "currency", ns: "converters", href: "/converters/currency" },
    { toolKey: "sunriseSunset", ns: "astronomy", href: "/astronomy/sunrise-sunset" },
  ],
  moonPhase: [
    { toolKey: "sunriseSunset", ns: "astronomy", href: "/astronomy/sunrise-sunset" },
    { toolKey: "eclipse", ns: "astronomy", href: "/astronomy/eclipse" },
    { toolKey: "worldClock", ns: "time", href: "/time/world-clock" },
    { toolKey: "durationCalculator", ns: "date", href: "/date/duration-calculator" },
  ],
  sunriseSunset: [
    { toolKey: "moonPhase", ns: "astronomy", href: "/astronomy/moon-phase" },
    { toolKey: "eclipse", ns: "astronomy", href: "/astronomy/eclipse" },
    { toolKey: "worldClock", ns: "time", href: "/time/world-clock" },
    { toolKey: "meetingPlanner", ns: "time", href: "/time/meeting-planner" },
  ],
  eclipse: [
    { toolKey: "moonPhase", ns: "astronomy", href: "/astronomy/moon-phase" },
    { toolKey: "sunriseSunset", ns: "astronomy", href: "/astronomy/sunrise-sunset" },
    { toolKey: "worldClock", ns: "time", href: "/time/world-clock" },
  ],
  finance: [
    { toolKey: "health", ns: "calculators", href: "/calculators/health" },
    { toolKey: "education", ns: "calculators", href: "/calculators/education" },
    { toolKey: "businessDays", ns: "date", href: "/date/business-days" },
  ],
  health: [
    { toolKey: "finance", ns: "calculators", href: "/calculators/finance" },
    { toolKey: "education", ns: "calculators", href: "/calculators/education" },
    { toolKey: "ageCalculator", ns: "date", href: "/date/age-calculator" },
  ],
  math: [
    { toolKey: "finance", ns: "calculators", href: "/calculators/finance" },
    { toolKey: "education", ns: "calculators", href: "/calculators/education" },
    { toolKey: "unit", ns: "converters", href: "/converters/unit" },
  ],
  education: [
    { toolKey: "finance", ns: "calculators", href: "/calculators/finance" },
    { toolKey: "math", ns: "calculators", href: "/calculators/math" },
    { toolKey: "durationCalculator", ns: "date", href: "/date/duration-calculator" },
  ],
};
