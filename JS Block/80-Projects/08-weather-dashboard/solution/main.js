import { findPlace, loadWeather } from "./api.js";
import { describe } from "./descriptions.js";

const KEY = "weather-cities";
const MAX_CITIES = 5;

const $ = (selector) => document.querySelector(selector);
const form = $("form");
const status = $("#status");
const weatherBox = $("#weather");

const degrees = new Intl.NumberFormat("en-IN", { style: "unit", unit: "celsius", maximumFractionDigits: 0 });
const weekday = new Intl.DateTimeFormat("en-IN", { weekday: "short", timeZone: "UTC" });

let current = null; // the running search

function loadCities() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        return Array.isArray(saved) ? saved.filter((city) => typeof city === "string") : [];
    } catch {
        return [];
    }
}

let cities = loadCities();

function rememberCity(name) {
    cities = [name, ...cities.filter((city) => city !== name)].slice(0, MAX_CITIES);
    try {
        localStorage.setItem(KEY, JSON.stringify(cities));
    } catch {
        // Without storage the page still works.
    }
    showCities();
}

function showCities() {
    $("#recent").replaceChildren(...cities.map((city) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = city;
        return button;
    }));
}

function createDay({ date, code, highest, lowest }) {
    const row = document.createElement("li");
    const name = document.createElement("strong");
    const text = document.createElement("span");
    const range = document.createElement("span");

    name.textContent = weekday.format(new Date(date)); // "2026-06-01" is midnight in UTC
    text.textContent = describe(code);
    range.textContent = `${degrees.format(lowest)} to ${degrees.format(highest)}`;
    row.append(name, text, range);
    return row;
}

function showWeather(place, weather) {
    $("#place").textContent = [place.name, place.country].filter(Boolean).join(", ");
    $("#temperature").textContent = degrees.format(weather.temperature);
    $("#description").textContent = describe(weather.code);
    $("#details").textContent = `Feels like ${degrees.format(weather.feelsLike)} · Wind ${Math.round(weather.wind)} km/h`;
    $("#days").replaceChildren(...weather.days.map(createDay));
    weatherBox.hidden = false;
    document.title = `${degrees.format(weather.temperature)} ${place.name}`;
}

async function search(city) {
    current?.abort();
    const controller = new AbortController();
    current = controller;

    form.elements.city.value = city;
    status.textContent = "Loading…";
    weatherBox.classList.add("old");

    try {
        const place = await findPlace(city, controller.signal);
        if (!place) {
            weatherBox.hidden = true;
            status.textContent = `There is no city called "${city}". Please check the spelling.`;
            return;
        }
        const weather = await loadWeather(place, controller.signal);
        showWeather(place, weather);
        rememberCity(place.name);
        status.textContent = "";
    } catch (error) {
        if (controller.signal.aborted) return; // a newer search has taken over
        console.error(error);
        weatherBox.hidden = true;
        status.textContent = "The weather could not be loaded. Please check your connection and try again.";
    } finally {
        if (current === controller) weatherBox.classList.remove("old");
    }
}

function openCity(city) {
    const url = new URL(location.href);
    url.searchParams.set("city", city);
    history.pushState(null, "", url);
    search(city);
}

function readAddress() {
    const city = new URLSearchParams(location.search).get("city");
    if (city) search(city);
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const city = form.elements.city.value.trim();
    if (city) openCity(city);
});

$("#recent").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) openCity(button.textContent);
});

addEventListener("popstate", readAddress);

showCities();
readAddress();
