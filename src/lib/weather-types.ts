export interface OpenMeteoResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current_weather: {
    temperature: number;
    windspeed: number;
    winddirection: number;
    weathercode: number;
    time: string;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    relative_humidity_2m: number[];
    apparent_temperature: number[];
    precipitation_probability: number[];
    weather_code: number[];
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: number[];
  };
}

export interface WeatherData {
  current: {
    temp: number;
    feelsLike: number;
    windSpeed: number;
    windDir: number;
    code: number;
    description: string;
    icon: string;
  };
  hourly: Array<{
    time: string;
    temp: number;
    humidity: number;
    precip: number;
    code: number;
  }>;
  daily: Array<{
    date: string;
    tempMax: number;
    tempMin: number;
    sunrise: string;
    sunset: string;
    uvIndex: number;
  }>;
}

export const WEATHER_CODES: Record<number, { description: string; icon: string }> = {
  0: { description: "Clear sky", icon: "☀️" },
  1: { description: "Mainly clear", icon: "🌤" },
  2: { description: "Partly cloudy", icon: "⛅" },
  3: { description: "Overcast", icon: "☁️" },
  45: { description: "Foggy", icon: "🌫" },
  48: { description: "Depositing rime fog", icon: "🌫" },
  51: { description: "Light drizzle", icon: "🌦" },
  53: { description: "Moderate drizzle", icon: "🌦" },
  55: { description: "Dense drizzle", icon: "🌧" },
  56: { description: "Light freezing drizzle", icon: "🌧" },
  57: { description: "Dense freezing drizzle", icon: "🌧" },
  61: { description: "Slight rain", icon: "🌦" },
  63: { description: "Moderate rain", icon: "🌧" },
  65: { description: "Heavy rain", icon: "🌧" },
  66: { description: "Light freezing rain", icon: "🌧" },
  67: { description: "Heavy freezing rain", icon: "🌧" },
  71: { description: "Slight snow", icon: "🌨" },
  73: { description: "Moderate snow", icon: "🌨" },
  75: { description: "Heavy snow", icon: "❄️" },
  77: { description: "Snow grains", icon: "❄️" },
  80: { description: "Slight rain showers", icon: "🌦" },
  81: { description: "Moderate rain showers", icon: "🌧" },
  82: { description: "Violent rain showers", icon: "🌧" },
  85: { description: "Slight snow showers", icon: "🌨" },
  86: { description: "Heavy snow showers", icon: "🌨" },
  95: { description: "Thunderstorm", icon: "⛈" },
  96: { description: "Thunderstorm with slight hail", icon: "⛈" },
  99: { description: "Thunderstorm with heavy hail", icon: "⛈" },
};

export function mapWeatherData(raw: OpenMeteoResponse): WeatherData {
  const wc = raw.current_weather;
  const codeInfo = WEATHER_CODES[wc.weathercode] || { description: "Unknown", icon: "❓" };
  return {
    current: {
      temp: wc.temperature,
      feelsLike: raw.hourly.apparent_temperature[0] || wc.temperature,
      windSpeed: wc.windspeed,
      windDir: wc.winddirection,
      code: wc.weathercode,
      description: codeInfo.description,
      icon: codeInfo.icon,
    },
    hourly: raw.hourly.time.slice(0, 24).map((t, i) => ({
      time: t,
      temp: raw.hourly.temperature_2m[i],
      humidity: raw.hourly.relative_humidity_2m[i],
      precip: raw.hourly.precipitation_probability[i],
      code: raw.hourly.weather_code[i],
    })),
    daily: raw.daily.time.map((t, i) => ({
      date: t,
      tempMax: raw.daily.temperature_2m_max[i],
      tempMin: raw.daily.temperature_2m_min[i],
      sunrise: raw.daily.sunrise[i],
      sunset: raw.daily.sunset[i],
      uvIndex: raw.daily.uv_index_max[i],
    })),
  };
}
