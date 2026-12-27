const PLACES = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST = "https://api.open-meteo.com/v1/forecast";
const TIME_LIMIT = 8000;

async function getJSON(address, parameters, signal) {
    const url = new URL(address);
    url.search = new URLSearchParams(parameters);

    const response = await fetch(url, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(TIME_LIMIT)])
    });
    if (!response.ok) throw new Error(`Open-Meteo answered ${response.status}`);
    return response.json();
}

export async function findPlace(name, signal) {
    const { results } = await getJSON(PLACES, { name, count: 1, language: "en" }, signal);
    if (!results?.length) return null;
    const [{ name: found, country = "", latitude, longitude }] = results;
    return { name: found, country, latitude, longitude };
}

// Translate the foreign format once, here. The page never sees it.
export async function loadWeather({ latitude, longitude }, signal) {
    const { current, daily } = await getJSON(FORECAST, {
        latitude,
        longitude,
        timezone: "auto",
        forecast_days: 5,
        current: "temperature_2m,apparent_temperature,weather_code,wind_speed_10m",
        daily: "weather_code,temperature_2m_max,temperature_2m_min"
    }, signal);

    return {
        temperature: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        wind: current.wind_speed_10m,
        code: current.weather_code,
        days: daily.time.map((date, i) => ({
            date,
            code: daily.weather_code[i],
            highest: daily.temperature_2m_max[i],
            lowest: daily.temperature_2m_min[i]
        }))
    };
}
