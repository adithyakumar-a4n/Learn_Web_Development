const PLACES = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST = "https://api.open-meteo.com/v1/forecast";

// Step 1: load JSON with a time limit, and check response.ok.

// Step 2: findPlace(name, signal) returns { name, country, latitude, longitude } or null.
// Parameters: name, count=1, language=en. The answer contains "results", or nothing.
export async function findPlace(name, signal) {
}

// Step 3: loadWeather(place, signal) returns only what the page needs.
// Parameters: latitude, longitude, timezone=auto, forecast_days=5,
// current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m
// daily=weather_code,temperature_2m_max,temperature_2m_min
export async function loadWeather(place, signal) {
}
