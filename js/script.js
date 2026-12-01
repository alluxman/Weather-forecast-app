// Get HTML elements
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const weatherCard = document.getElementById("weather-card");

// Listen for form submission
searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();
    if (city === "") {
        return;
    }
    
    getCityCoordinates(city).then(cityData => {
        if (!cityData) {
            weatherCard.innerHTML = `
                <h2>City not found</h2>
                <p>Please enter a valid city name</p>
            `;
            return;
        }
        return getWeather(cityData.latitude, cityData.longitude).then(weather => {
            weatherCard.innerHTML = `
                <h2>${cityData.name}, ${cityData.country}</h2>
                <p class="weather-description">${getWeatherDescription(weather.weather_code)}</p>
                <p class="temperature">${weather.temperature_2m} °C</p>
                <div class="weather-details">
                    <p>Feels like: ${weather.apparent_temperature} °C</p>
                    <p>Humidity: ${weather.relative_humidity_2m}%</p>
                    <p>Wind speed: ${weather.wind_speed_10m} km/h</p>
                </div>
            `;
        });
    }).catch(error => {
        weatherCard.innerHTML = `
            <h2>Something went wrong</h2>
            <p>Unable to load weather data. Please try again.</p>
        `;
        console.error("Error:", error);
    });
});
// Search for a city using the geocoding API (open-meteo.com)
async function getCityCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);
    if(!response.ok) {
        throw new Error("Geocoding request failed");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0){
        return null;
    }
    return data.results[0];
}

// Get current weather using the Weather Forecast API
async function getWeather(latitude, longitude) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error("Weather request failed");
    }

    const data = await response.json();

    return data.current;
}

// Get weather description from weather code
function getWeatherDescription(code) {
    const descriptions = {
        "0": "Clear sky",
        "1": "Mainly clear",
        "2": "Partly cloudy",
        "3": "Overcast",
        "45": "Fog",
        "48": "Depositing rime fog",
        "51": "Light drizzle",
        "53": "Moderate drizzle",
        "55": "Dense drizzle",
        "56": "Light freezing drizzle",
        "57": "Dense freezing drizzle",
        "61": "Slight rain",
        "63": "Moderate rain",
        "65": "Heavy rain",
        "66": "Light freezing rain",
        "67": "Heavy freezing rain",
        "71": "Slight snowfall",
        "73": "Moderate snowfall",
        "75": "Heavy snowfall",
        "77": "Snow grains",
        "80": "Slight rain showers",
        "81": "Moderate rain showers",
        "82": "Violent rain showers",
        "85": "Slight snow showers",
        "86": "Heavy snow showers",
        "95": "Thunderstorm",
        "96": "Thunderstorm with slight hail",
        "99": "Thunderstorm with heavy hail"
    };

    return descriptions[code] || "Unknown weather conditions";
}