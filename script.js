
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");

async function getWeather() {
    const city = cityInput.value.trim();

    if (city === "") {
        weatherResult.innerHTML = "<h2>Please enter a city name!</h2>";
        return;
    }

    weatherResult.innerHTML = "<h2>Loading...</h2>";

    try {
        // Get city coordinates
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to find city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found!");
        }

        const location = geoData.results[0];
        const latitude = location.latitude;
        const longitude = location.longitude;

        // Get weather information
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather data.");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        // Weather condition
        const weatherCodes = {
            0: ["Clear Sky", "☀️"],
            1: ["Mainly Clear", "🌤️"],
            2: ["Partly Cloudy", "⛅"],
            3: ["Overcast", "☁️"],
            45: ["Foggy", "🌫️"],
            48: ["Foggy", "🌫️"],
            51: ["Light Drizzle", "🌦️"],
            53: ["Drizzle", "🌦️"],
            55: ["Heavy Drizzle", "🌧️"],
            61: ["Light Rain", "🌧️"],
            63: ["Rain", "🌧️"],
            65: ["Heavy Rain", "🌧️"],
            71: ["Light Snow", "🌨️"],
            73: ["Snow", "❄️"],
            75: ["Heavy Snow", "❄️"],
            80: ["Rain Showers", "🌦️"],
            81: ["Rain Showers", "🌧️"],
            82: ["Heavy Rain Showers", "⛈️"],
            95: ["Thunderstorm", "⛈️"]
        };

        const condition = weatherCodes[current.weather_code] || ["Unknown", "🌡️"];

        // Display weather details
        weatherResult.innerHTML = `
            <h2>${location.name}, ${location.country}</h2>

            <div class="weather-icon">${condition[1]}</div>

            <h3>${condition[0]}</h3>

            <div class="temperature">
                ${current.temperature_2m}°C
            </div>

            <p>🌡️ Feels Like: ${current.apparent_temperature}°C</p>
            <p>💧 Humidity: ${current.relative_humidity_2m}%</p>
            <p>💨 Wind Speed: ${current.wind_speed_10m} km/h</p>
            <p>🌧️ Precipitation: ${current.precipitation} mm</p>
        `;

    } catch (error) {
        weatherResult.innerHTML = `<h2>⚠️ ${error.message}</h2>`;
    }
}

// Search when Enter key is pressed
cityInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});
