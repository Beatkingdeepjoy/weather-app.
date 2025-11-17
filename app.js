// API Configuration
const API_KEY = '574a5859e220c3085293bead341e6c7c';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM Elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');
const mainContent = document.getElementById('main-content');

// Weather display elements
const cityName = document.getElementById('city-name');
const currentDate = document.getElementById('current-date');
const currentTime = document.getElementById('current-time');
const currentTemp = document.getElementById('current-temp');
const weatherIcon = document.getElementById('weather-icon');
const weatherDesc = document.getElementById('weather-desc');
const windSpeed = document.getElementById('wind-speed');
const humidity = document.getElementById('humidity');
const feelsLike = document.getElementById('feels-like');
const pressure = document.getElementById('pressure');

// Forecast containers
const hourlyForecast = document.getElementById('hourly-forecast');
const dailyForecast = document.getElementById('daily-forecast');

// Sun/Moon elements
const sunrise = document.getElementById('sunrise');
const sunset = document.getElementById('sunset');
const moonPhase = document.getElementById('moon-phase');
const uvIndex = document.getElementById('uv-index');

// Air quality elements
const aqiValue = document.getElementById('aqi-value');
const aqiStatus = document.getElementById('aqi-status');
const visibility = document.getElementById('visibility');
const cloudiness = document.getElementById('cloudiness');

// Animation elements
const rainAnimation = document.getElementById('rain-animation');
const snowAnimation = document.getElementById('snow-animation');
const sunAnimation = document.getElementById('sun-animation');
const lightningAnimation = document.getElementById('lightning-animation');
const particlesContainer = document.getElementById('particles');
const body = document.body;

// Background layers for parallax
const bgLayer1 = document.querySelector('.bg-layer-1');
const bgLayer2 = document.querySelector('.bg-layer-2');
const bgLayer3 = document.querySelector('.bg-layer-3');

// Tripura cities for demo
const tripuraCities = [
    "Agartala", "Udaipur", "Dharmanagar", "Kailashahar", "Belonia",
    "Khowai", "Teliamura", "Ambassa", "Melaghar", "Sonamura"
];

// Initialize with a random Tripura city
window.addEventListener('DOMContentLoaded', () => {
    const randomCity = tripuraCities[Math.floor(Math.random() * tripuraCities.length)];
    cityInput.value = randomCity;
    getWeatherData(randomCity);
    updateDateTime();
    setInterval(updateDateTime, 1000);
    createParticles();
    setupParallax();
});

// Setup parallax effect (reduced impact on small screens)
function setupParallax() {
    document.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 768) return; // disable on small screens
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;

        bgLayer1.style.transform = `translate(${x * 20}px, ${y * 20}px)`;
        bgLayer2.style.transform = `translate(${x * 40}px, ${y * 40}px)`;
        bgLayer3.style.transform = `translate(${x * 60}px, ${y * 60}px)`;
    });
}

// Create floating particles (reduced count on small screens)
function createParticles() {
    particlesContainer.innerHTML = '';
    const count = window.innerWidth <= 480 ? 6 : 30;
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';

        const size = Math.random() * 10 + 5;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;

        particle.style.left = `${Math.random() * 100}%`;
        particle.style.animationDelay = `${Math.random() * 15}s`;
        particle.style.animationDuration = `${15 + Math.random() * 10}s`;

        particlesContainer.appendChild(particle);
    }
}

// Search functionality
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherData(city);
        }
    }
});

// Update date and time
function updateDateTime() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDate.textContent = now.toLocaleDateString('en-US', options);
    currentTime.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

// Get weather data from OpenWeatherMap API
async function getWeatherData(city) {
    showLoading();
    hideError();

    try {
        // Get current weather
        const currentResponse = await fetch(`${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);

        if (!currentResponse.ok) {
            throw new Error('City not found');
        }

        const currentData = await currentResponse.json();

        // Get 5-day forecast
        const forecastResponse = await fetch(`${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
        const forecastData = await forecastResponse.json();

        // Process and display data
        const processedData = processWeatherData(currentData, forecastData);
        displayWeatherData(processedData);
        updateBackground(processedData.current.icon);

        hideLoading();
    } catch (error) {
        console.error('Error fetching weather data:', error);
        showError();
        hideLoading();
    }
}

// Process API data into our format
function processWeatherData(currentData, forecastData) {
    // Process current weather
    const current = {
        temp: Math.round(currentData.main.temp),
        feelsLike: Math.round(currentData.main.feels_like),
        description: currentData.weather[0].description,
        icon: mapWeatherIcon(currentData.weather[0].main, currentData.weather[0].description),
        humidity: currentData.main.humidity,
        windSpeed: Math.round(currentData.wind.speed * 3.6), // Convert m/s to km/h
        pressure: currentData.main.pressure,
        visibility: (currentData.visibility / 1000).toFixed(1), // Convert to km
        cloudiness: currentData.clouds.all
    };

    // Process sunrise/sunset times
    const sunriseTime = new Date(currentData.sys.sunrise * 1000);
    const sunsetTime = new Date(currentData.sys.sunset * 1000);

    const astronomy = {
        sunrise: sunriseTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        sunset: sunsetTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        moonPhase: calculateMoonPhase(new Date()),
        uvIndex: Math.floor(Math.random() * 5) + 1 // Mock UV index
    };

    // Process hourly forecast (next 12 hours)
    const hourly = [];
    for (let i = 0; i < 4; i++) { // 4 data points (3 hours apart = 12 hours)
        const forecast = forecastData.list[i];
        const time = new Date(forecast.dt * 1000);

        hourly.push({
            time: time.toLocaleTimeString('en-US', { hour: '2-digit' }),
            temp: Math.round(forecast.main.temp),
            icon: mapWeatherIcon(forecast.weather[0].main, forecast.weather[0].description)
        });
    }

    // Process daily forecast (next 5 days)
    const daily = [];
    const dailyData = {};

    // Group forecast by day
    forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'short' });

        if (!dailyData[day]) {
            dailyData[day] = {
                minTemp: item.main.temp_min,
                maxTemp: item.main.temp_max,
                icons: [mapWeatherIcon(item.weather[0].main, item.weather[0].description)]
            };
        } else {
            dailyData[day].minTemp = Math.min(dailyData[day].minTemp, item.main.temp_min);
            dailyData[day].maxTemp = Math.max(dailyData[day].maxTemp, item.main.temp_max);
            dailyData[day].icons.push(mapWeatherIcon(item.weather[0].main, item.weather[0].description));
        }
    });

    // Convert to array and get most common icon for each day
    let dayCount = 0;
    for (const day in dailyData) {
        if (dayCount >= 5) break;

        // Get most common icon
        const iconCounts = {};
        dailyData[day].icons.forEach(icon => {
            iconCounts[icon] = (iconCounts[icon] || 0) + 1;
        });

        const mostCommonIcon = Object.keys(iconCounts).reduce((a, b) =>
            iconCounts[a] > iconCounts[b] ? a : b
        );

        daily.push({
            day: dayCount === 0 ? 'Today' : day,
            maxTemp: Math.round(dailyData[day].maxTemp),
            minTemp: Math.round(dailyData[day].minTemp),
            icon: mostCommonIcon
        });

        dayCount++;
    }

    // Mock air quality data (OpenWeatherMap One Call API needed for real AQI)
    const airQuality = {
        aqi: Math.floor(Math.random() * 100) + 20,
        status: "Good"
    };

    return {
        city: currentData.name,
        current: current,
        hourly: hourly,
        daily: daily,
        astronomy: astronomy,
        airQuality: airQuality
    };
}

// Map OpenWeatherMap condition to our icon system
function mapWeatherIcon(main, description) {
    const conditionMap = {
        'Clear': 'clear',
        'Clouds': 'clouds',
        'Rain': 'rain',
        'Drizzle': 'rain',
        'Thunderstorm': 'thunderstorm',
        'Snow': 'snow',
        'Mist': 'mist',
        'Smoke': 'mist',
        'Haze': 'mist',
        'Dust': 'mist',
        'Fog': 'mist',
        'Sand': 'mist',
        'Ash': 'mist',
        'Squall': 'rain',
        'Tornado': 'thunderstorm'
    };

    return conditionMap[main] || 'clear';
}

// Calculate moon phase (simplified)
function calculateMoonPhase(date) {
    const phases = [
        'New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous',
        'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'
    ];

    // Simplified calculation based on day of lunar cycle
    const cycleDay = (date.getDate() % 29) + 1;
    const phaseIndex = Math.floor((cycleDay / 29) * 8) % 8;

    return phases[phaseIndex];
}

// Show loading state
function showLoading() {
    loading.style.display = 'block';
    mainContent.style.opacity = '0.5';
}

// Hide loading state
function hideLoading() {
    loading.style.display = 'none';
    mainContent.style.opacity = '1';
}

// Show error message
function showError() {
    errorMessage.style.display = 'block';
}

// Hide error message
function hideError() {
    errorMessage.style.display = 'none';
}

// Update background based on weather condition
function updateBackground(condition) {
    // Remove all weather classes
    body.classList.remove('clear', 'clouds', 'rain', 'thunderstorm', 'snow', 'mist');

    // Add the appropriate class
    body.classList.add(condition);

    // Show/hide animations based on condition
    rainAnimation.style.display = condition === 'rain' ? 'block' : 'none';
    snowAnimation.style.display = condition === 'snow' ? 'block' : 'none';
    sunAnimation.style.display = condition === 'clear' ? 'block' : 'none';
    lightningAnimation.style.display = condition === 'thunderstorm' ? 'block' : 'none';

    // Create rain drops if needed
    if (condition === 'rain') {
        createRainDrops();
    } else {
        rainAnimation.innerHTML = '';
    }

    // Create snow flakes if needed
    if (condition === 'snow') {
        createSnowFlakes();
    } else {
        snowAnimation.innerHTML = '';
    }

    // Create lightning if needed
    if (condition === 'thunderstorm') {
        createLightning();
    } else {
        lightningAnimation.innerHTML = '';
    }
}

// Create rain drops for animation
function createRainDrops() {
    rainAnimation.innerHTML = '';
    const count = window.innerWidth <= 480 ? 40 : 100;
    for (let i = 0; i < count; i++) {
        const drop = document.createElement('div');
        drop.className = 'drop';
        drop.style.left = `${Math.random() * 100}%`;
        drop.style.animationDelay = `${Math.random() * 2}s`;
        drop.style.animationDuration = `${0.5 + Math.random() * 1}s`;
        rainAnimation.appendChild(drop);
    }
}

// Create snow flakes for animation
function createSnowFlakes() {
    snowAnimation.innerHTML = '';
    const count = window.innerWidth <= 480 ? 20 : 50;
    for (let i = 0; i < count; i++) {
        const flake = document.createElement('div');
        flake.className = 'flake';
        flake.style.left = `${Math.random() * 100}%`;
        flake.style.animationDelay = `${Math.random() * 10}s`;
        flake.style.animationDuration = `${5 + Math.random() * 10}s`;
        snowAnimation.appendChild(flake);
    }
}

// Create lightning for animation
function createLightning() {
    lightningAnimation.innerHTML = '';
    for (let i = 0; i < 5; i++) {
        const bolt = document.createElement('div');
        bolt.className = 'bolt';
        bolt.style.left = `${Math.random() * 100}%`;
        bolt.style.top = `${Math.random() * 50}%`;
        bolt.style.transform = `rotate(${Math.random() * 30 - 15}deg)`;
        bolt.style.animationDelay = `${Math.random() * 2}s`;
        lightningAnimation.appendChild(bolt);
    }
}

// Display weather data
function displayWeatherData(data) {
    // Current weather
    cityName.textContent = data.city;
    currentTemp.textContent = data.current.temp;
    weatherDesc.textContent = data.current.description;
    windSpeed.textContent = `${data.current.windSpeed} km/h`;
    humidity.textContent = `${data.current.humidity}%`;
    feelsLike.textContent = `${data.current.feelsLike}°C`;
    pressure.textContent = `${data.current.pressure} hPa`;

    // Weather icon
    updateWeatherIcon(weatherIcon, data.current.icon);

    // Hourly forecast
    displayHourlyForecast(data.hourly);

    // Daily forecast
    displayDailyForecast(data.daily);

    // Sun and moon times
    sunrise.textContent = data.astronomy.sunrise;
    sunset.textContent = data.astronomy.sunset;
    moonPhase.textContent = data.astronomy.moonPhase;
    uvIndex.textContent = data.astronomy.uvIndex;

    // Air quality
    aqiValue.textContent = data.airQuality.aqi;
    aqiStatus.textContent = data.airQuality.status;
    aqiStatus.className = `aqi-status ${data.airQuality.status.toLowerCase()}`;
    visibility.textContent = `${data.current.visibility} km`;
    cloudiness.textContent = `${data.current.cloudiness}%`;
}

// Update weather icon based on condition
function updateWeatherIcon(iconElement, condition) {
    const icons = {
        'clear': 'fas fa-sun sun',
        'clouds': 'fas fa-cloud cloud',
        'rain': 'fas fa-cloud-rain rain',
        'thunderstorm': 'fas fa-bolt storm',
        'snow': 'fas fa-snowflake snow',
        'mist': 'fas fa-smog cloud'
    };

    const iconClass = icons[condition] || 'fas fa-sun sun';
    iconElement.innerHTML = `<i class="${iconClass}"></i>`;
}

// Display hourly forecast
function displayHourlyForecast(hourlyData) {
    hourlyForecast.innerHTML = '';

    hourlyData.forEach(hour => {
        const card = document.createElement('div');
        card.className = 'hourly-card';

        card.innerHTML = `
            <div class="hourly-time">${hour.time}</div>
            <div class="hourly-icon">${getWeatherIconHTML(hour.icon)}</div>
            <div class="hourly-temp">${hour.temp}°C</div>
        `;

        hourlyForecast.appendChild(card);
    });
}

// Display daily forecast
function displayDailyForecast(dailyData) {
    dailyForecast.innerHTML = '';

    dailyData.forEach(day => {
        const card = document.createElement('div');
        card.className = 'daily-card';

        card.innerHTML = `
            <div class="daily-day">${day.day}</div>
            <div class="daily-icon">${getWeatherIconHTML(day.icon)}</div>
            <div class="daily-temp">
                <span class="high-temp">${day.maxTemp}°</span>
                <span class="low-temp">${day.minTemp}°</span>
            </div>
        `;

        dailyForecast.appendChild(card);
    });
}

// Get weather icon HTML
function getWeatherIconHTML(condition) {
    const icons = {
        'clear': '<i class="fas fa-sun sun"></i>',
        'clouds': '<i class="fas fa-cloud cloud"></i>',
        'rain': '<i class="fas fa-cloud-rain rain"></i>',
        'thunderstorm': '<i class="fas fa-bolt storm"></i>',
        'snow': '<i class="fas fa-snowflake snow"></i>',
        'mist': '<i class="fas fa-smog cloud"></i>'
    };

    return icons[condition] || '<i class="fas fa-sun sun"></i>';
}
