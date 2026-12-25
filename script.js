const STORAGE_KEY = "rodina_last_city";
let useFahrenheit = false;
let lastWeatherData = null;

const form = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const unitToggle = document.getElementById("unitToggle");
const statusEl = document.getElementById("status");
const cardEl = document.getElementById("weatherCard");

function toDisplayTemp(celsius) {
  if (useFahrenheit) {
    return `${((celsius * 9) / 5 + 32).toFixed(1)} °F`;
  }
  return `${celsius.toFixed(1)} °C`;
}

function getSkyNote(cloudCover) {
  if (cloudCover <= 20) return "Clear night";
  if (cloudCover <= 60) return "Partly cloudy";
  return "Overcast";
}

function renderWeather(data) {
  lastWeatherData = data;
  document.getElementById("cityName").textContent = `${data.city}, ${data.country}`;
  document.getElementById("tempValue").textContent = toDisplayTemp(data.temp);
  document.getElementById("feelsLike").textContent = toDisplayTemp(data.feelsLike);
  document.getElementById("humidity").textContent = `${data.humidity}%`;
  document.getElementById("windSpeed").textContent = `${data.wind} km/h`;
  document.getElementById("skyNote").textContent = getSkyNote(data.clouds);
  cardEl.classList.remove("hidden");
}

async function fetchWeather(city) {
  statusEl.textContent = "Loading...";
  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      statusEl.textContent = "City not found. Try another name.";
      cardEl.classList.add("hidden");
      return;
    }

    const place = geoData.results[0];
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,cloud_cover`
    );
    const weatherData = await weatherRes.json();
    const current = weatherData.current;

    localStorage.setItem(STORAGE_KEY, place.name);
    statusEl.textContent = "";

    renderWeather({
      city: place.name,
      country: place.country_code || "",
      temp: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      wind: current.wind_speed_10m,
      clouds: current.cloud_cover,
    });
  } catch (err) {
    statusEl.textContent = "Network error while fetching weather.";
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (city) fetchWeather(city);
});

unitToggle.addEventListener("click", () => {
  useFahrenheit = !useFahrenheit;
  if (lastWeatherData) renderWeather(lastWeatherData);
});

const savedCity = localStorage.getItem(STORAGE_KEY) || "Cairo";
cityInput.value = savedCity;
fetchWeather(savedCity);
