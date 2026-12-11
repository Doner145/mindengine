import { z } from "zod";

// Usa Open-Meteo: gratis y sin clave de API.
const CODIGOS = {
  0: "despejado", 1: "mayormente despejado", 2: "parcialmente nublado", 3: "nublado",
  45: "niebla", 48: "niebla con escarcha", 51: "llovizna ligera", 53: "llovizna", 55: "llovizna intensa",
  61: "lluvia ligera", 63: "lluvia", 65: "lluvia intensa", 71: "nieve ligera", 73: "nieve", 75: "nieve intensa",
  80: "chubascos ligeros", 81: "chubascos", 82: "chubascos fuertes", 95: "tormenta",
  96: "tormenta con granizo", 99: "tormenta fuerte con granizo",
};

export default {
  name: "clima",
  description: "Obtiene el tiempo actual y el pronóstico de los próximos días para una ciudad.",
  input: z.object({
    ciudad: z.string().describe("Nombre de la ciudad, p. ej. 'Madrid' o 'Buenos Aires'"),
    dias: z.number().int().min(1).max(7).optional().describe("Días de pronóstico (1-7, por defecto 3)"),
  }),
  async run({ ciudad, dias = 3 }) {
    const geo = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?count=1&language=es&name=${encodeURIComponent(ciudad)}`,
    ).then((r) => r.json());
    const lugar = geo.results?.[0];
    if (!lugar) return `No encontré la ciudad "${ciudad}".`;

    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lugar.latitude}&longitude=${lugar.longitude}` +
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code` +
      `&timezone=auto&forecast_days=${dias}`;
    const w = await fetch(url).then((r) => r.json());

    return {
      lugar: `${lugar.name}, ${lugar.admin1 ?? ""} ${lugar.country ?? ""}`.trim(),
      ahora: {
        temperatura_c: w.current.temperature_2m,
        sensacion_c: w.current.apparent_temperature,
        humedad: w.current.relative_humidity_2m,
        viento_kmh: w.current.wind_speed_10m,
        cielo: CODIGOS[w.current.weather_code] ?? `código ${w.current.weather_code}`,
      },
      pronostico: w.daily.time.map((fecha, i) => ({
        fecha,
        max_c: w.daily.temperature_2m_max[i],
        min_c: w.daily.temperature_2m_min[i],
        prob_lluvia: w.daily.precipitation_probability_max[i],
        cielo: CODIGOS[w.daily.weather_code[i]] ?? "",
      })),
    };
  },
};
