// ==================== WEATHER APP - JAVASCRIPT ====================
// Developed by Muhammad Awais Altaf | © 2026
// Uses Open-Meteo API (Free, No API Key Required)
// Uses OpenWeatherMap CDN for REAL weather icons (Free)
// Uses Unsplash for dynamic background images (Free)
// Uses OpenStreetMap Nominatim for Geocoding (Free)
// Uses Browser Geolocation API for user's current location

// ==================== CONFIGURATION ====================
const CONFIG = {
    WEATHER_API: 'https://api.open-meteo.com/v1/forecast',
    GEOCODING_API: 'https://nominatim.openstreetmap.org/search',
    REVERSE_GEOCODING_API: 'https://nominatim.openstreetmap.org/reverse',
    ICON_CDN: 'https://openweathermap.org/img/wn',
    MAX_RECENT_SEARCHES: 5,
    DEFAULT_CITY: 'London',
    DEFAULT_LAT: 51.5074,
    DEFAULT_LON: -0.1278,
};

// WMO Weather Codes mapping
const WMO_TO_OWM = {
    0:  { day: '01d', night: '01n', desc: 'Clear Sky', bgKeyword: 'clear sky sunny landscape' },
    1:  { day: '02d', night: '02n', desc: 'Mainly Clear', bgKeyword: 'partly cloudy sky landscape' },
    2:  { day: '03d', night: '03n', desc: 'Partly Cloudy', bgKeyword: 'cloudy sky landscape' },
    3:  { day: '04d', night: '04n', desc: 'Overcast', bgKeyword: 'overcast cloudy dark sky' },
    45: { day: '50d', night: '50n', desc: 'Fog', bgKeyword: 'fog misty morning landscape' },
    48: { day: '50d', night: '50n', desc: 'Rime Fog', bgKeyword: 'fog frost winter landscape' },
    51: { day: '09d', night: '09n', desc: 'Light Drizzle', bgKeyword: 'light rain drizzle landscape' },
    53: { day: '09d', night: '09n', desc: 'Drizzle', bgKeyword: 'rain drizzle wet landscape' },
    55: { day: '09d', night: '09n', desc: 'Heavy Drizzle', bgKeyword: 'heavy rain wet landscape' },
    56: { day: '09d', night: '09n', desc: 'Freezing Drizzle', bgKeyword: 'freezing rain ice winter' },
    57: { day: '09d', night: '09n', desc: 'Heavy Freezing Drizzle', bgKeyword: 'freezing rain ice storm' },
    61: { day: '10d', night: '10n', desc: 'Light Rain', bgKeyword: 'light rain drops window' },
    63: { day: '10d', night: '10n', desc: 'Rain', bgKeyword: 'rain rainy day landscape' },
    65: { day: '10d', night: '10n', desc: 'Heavy Rain', bgKeyword: 'heavy rain storm landscape' },
    66: { day: '10d', night: '10n', desc: 'Freezing Rain', bgKeyword: 'freezing rain ice winter' },
    67: { day: '10d', night: '10n', desc: 'Heavy Freezing Rain', bgKeyword: 'ice storm freezing rain' },
    71: { day: '13d', night: '13n', desc: 'Light Snow', bgKeyword: 'light snow winter landscape' },
    73: { day: '13d', night: '13n', desc: 'Snow', bgKeyword: 'snow winter landscape nature' },
    75: { day: '13d', night: '13n', desc: 'Heavy Snow', bgKeyword: 'heavy snow blizzard winter' },
    77: { day: '13d', night: '13n', desc: 'Snow Grains', bgKeyword: 'snow winter landscape' },
    80: { day: '09d', night: '09n', desc: 'Rain Showers', bgKeyword: 'rain shower wet landscape' },
    81: { day: '09d', night: '09n', desc: 'Heavy Showers', bgKeyword: 'heavy rain shower storm' },
    82: { day: '09d', night: '09n', desc: 'Violent Showers', bgKeyword: 'torrential rain storm flood' },
    85: { day: '13d', night: '13n', desc: 'Snow Showers', bgKeyword: 'snow shower winter landscape' },
    86: { day: '13d', night: '13n', desc: 'Heavy Snow Showers', bgKeyword: 'heavy snow blizzard winter' },
    95: { day: '11d', night: '11n', desc: 'Thunderstorm', bgKeyword: 'thunderstorm lightning sky' },
    96: { day: '11d', night: '11n', desc: 'Thunderstorm & Hail', bgKeyword: 'thunderstorm hail storm' },
    99: { day: '11d', night: '11n', desc: 'Severe Thunderstorm', bgKeyword: 'severe thunderstorm lightning' },
};

// ==================== BACKGROUND IMAGE ====================
const FALLBACK_BACKGROUNDS = {
    clear: 'https://images.unsplash.com/photo-1601297183305-6df142704ea2?w=1920&q=80',
    cloudy: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?w=1920&q=80',
    rain: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=1920&q=80',
    snow: 'https://images.unsplash.com/photo-1491002052546-bf38f186af56?w=1920&q=80',
    thunder: 'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?w=1920&q=80',
    fog: 'https://images.unsplash.com/photo-1487621167305-5d248087c724?w=1920&q=80',
    night: 'https://images.unsplash.com/photo-1532978379173-523e16f371f2?w=1920&q=80',
};

function getFallbackBackground(wmoCode, isDay) {
    if (!isDay) return FALLBACK_BACKGROUNDS.night;
    if (wmoCode === 0 || wmoCode === 1) return FALLBACK_BACKGROUNDS.clear;
    if (wmoCode === 2 || wmoCode === 3) return FALLBACK_BACKGROUNDS.cloudy;
    if (wmoCode >= 51 && wmoCode <= 67) return FALLBACK_BACKGROUNDS.rain;
    if (wmoCode >= 71 && wmoCode <= 77) return FALLBACK_BACKGROUNDS.snow;
    if (wmoCode >= 80 && wmoCode <= 82) return FALLBACK_BACKGROUNDS.rain;
    if (wmoCode >= 85 && wmoCode <= 86) return FALLBACK_BACKGROUNDS.snow;
    if (wmoCode >= 95) return FALLBACK_BACKGROUNDS.thunder;
    if (wmoCode >= 45 && wmoCode <= 48) return FALLBACK_BACKGROUNDS.fog;
    return FALLBACK_BACKGROUNDS.clear;
}

function updateBackground(wmoCode, isDay) {
    const bgElement = document.getElementById('bg-image');
    const fallbackUrl = getFallbackBackground(wmoCode, isDay);

    const img = new Image();
    img.onload = () => {
        bgElement.style.backgroundImage = `url('${fallbackUrl}')`;
    };
    img.onerror = () => {
        bgElement.style.background = 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)';
    };
    img.src = fallbackUrl;
}

// ==================== REAL WEATHER ICON URL BUILDER ====================
function getWeatherIconUrl(wmoCode, isDay = 1, size = '4x') {
    const mapping = WMO_TO_OWM[wmoCode];
    if (!mapping) {
        return `${CONFIG.ICON_CDN}/01d@${size}.png`;
    }
    const iconCode = isDay ? mapping.day : mapping.night;
    return `${CONFIG.ICON_CDN}/${iconCode}@${size}.png`;
}

function getWeatherDescription(wmoCode) {
    return WMO_TO_OWM[wmoCode]?.desc || 'Unknown';
}

// ==================== DOM ELEMENTS ====================
const elements = {
    bgImage: document.getElementById('bg-image'),
    splashScreen: document.getElementById('splash-screen'),
    mainApp: document.getElementById('main-app'),
    getStartBtn: document.getElementById('get-start-btn'),
    splashIcon: document.getElementById('splash-icon'),

    searchOverlay: document.getElementById('search-overlay'),
    closeSearch: document.getElementById('close-search'),
    cityInput: document.getElementById('city-input'),
    searchBtn: document.getElementById('search-btn'),
    searchError: document.getElementById('search-error'),
    searchLoading: document.getElementById('search-loading'),
    recentList: document.getElementById('recent-list'),

    loadingScreen: document.getElementById('loading-screen'),
    errorScreen: document.getElementById('error-screen'),
    retryBtn: document.getElementById('retry-btn'),
    errorMessage: document.getElementById('error-message'),

    weatherContent: document.getElementById('weather-content'),

    locationBtn: document.getElementById('location-btn'),
    currentDayName: document.getElementById('current-day-name'),
    searchToggle: document.getElementById('search-toggle'),

    conditionIcon: document.getElementById('condition-icon'),
    conditionText: document.getElementById('condition-text'),
    cityName: document.getElementById('city-name'),
    currentTemp: document.getElementById('current-temp'),
    feelsLike: document.getElementById('feels-like'),
    changeLocation: document.getElementById('change-location'),

    humidity: document.getElementById('humidity'),
    pressure: document.getElementById('pressure'),
    rainChance: document.getElementById('rain-chance'),
    windSpeed: document.getElementById('wind-speed'),

    hourlyContainer: document.getElementById('hourly-container'),
};

// ==================== STATE ====================
let currentState = {
    lat: CONFIG.DEFAULT_LAT,
    lon: CONFIG.DEFAULT_LON,
    city: CONFIG.DEFAULT_CITY,
    country: 'UK',
    weatherData: null,
    recentSearches: JSON.parse(localStorage.getItem('recentSearches')) || [],
};

// Check if user has visited before (for auto-location feature)
const HAS_VISITED_KEY = 'weatherAppVisited';
const hasVisitedBefore = localStorage.getItem(HAS_VISITED_KEY) === 'true';

// ==================== UTILITY FUNCTIONS ====================
function formatDate(date, options = {}) {
    const defaultOptions = { weekday: 'long' };
    return new Date(date).toLocaleDateString('en-US', { ...defaultOptions, ...options });
}

function formatTime(dateStr) {
    return new Date(dateStr).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
    });
}

function formatHour(timeStr) {
    return new Date(timeStr).toLocaleTimeString('en-US', { 
        hour: 'numeric',
        hour12: true 
    });
}

function getDayName(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long' });
}

function showError(message) {
    elements.errorMessage.textContent = message;
    elements.loadingScreen.classList.add('hidden');
    elements.weatherContent.classList.add('hidden');
    elements.errorScreen.classList.remove('hidden');
}

function showLoading() {
    elements.errorScreen.classList.add('hidden');
    elements.weatherContent.classList.add('hidden');
    elements.loadingScreen.classList.remove('hidden');
}

function showWeather() {
    elements.loadingScreen.classList.add('hidden');
    elements.errorScreen.classList.add('hidden');
    elements.weatherContent.classList.remove('hidden');
}

// ==================== API FUNCTIONS ====================
async function getCoordinates(cityName) {
    try {
        const response = await fetch(
            `${CONFIG.GEOCODING_API}?q=${encodeURIComponent(cityName)}&format=json&limit=1`,
            { headers: { 'Accept': 'application/json' } }
        );

        if (!response.ok) throw new Error('Geocoding failed');

        const data = await response.json();

        if (!data || data.length === 0) {
            throw new Error('City not found');
        }

        return {
            lat: parseFloat(data[0].lat),
            lon: parseFloat(data[0].lon),
            city: data[0].name,
            country: data[0].display_name.split(',').pop().trim(),
        };
    } catch (error) {
        throw error;
    }
}

async function getCityName(lat, lon) {
    try {
        const response = await fetch(
            `${CONFIG.REVERSE_GEOCODING_API}?lat=${lat}&lon=${lon}&format=json`,
            { headers: { 'Accept': 'application/json' } }
        );

        if (!response.ok) throw new Error('Reverse geocoding failed');

        const data = await response.json();

        return {
            city: data.address?.city || data.address?.town || data.address?.village || 'Unknown',
            country: data.address?.country || '',
        };
    } catch (error) {
        return { city: 'Unknown', country: '' };
    }
}

async function fetchWeatherData(lat, lon) {
    const url = `${CONFIG.WEATHER_API}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,weather_code,is_day,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) throw new Error('Weather API failed');

    return await response.json();
}

// ==================== GEOLOCATION - GET USER'S CURRENT LOCATION ====================
function getUserLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation not supported'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                try {
                    const location = await getCityName(lat, lon);
                    resolve({
                        lat: lat,
                        lon: lon,
                        city: location.city,
                        country: location.country,
                    });
                } catch (error) {
                    resolve({
                        lat: lat,
                        lon: lon,
                        city: 'My Location',
                        country: '',
                    });
                }
            },
            (error) => {
                reject(error);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    });
}

// Handle location button click
async function handleLocationClick() {
    const originalIcon = elements.locationBtn.innerHTML;
    elements.locationBtn.innerHTML = '<div class="spinner" style="width:18px;height:18px;border-width:2px;"></div>';
    elements.locationBtn.disabled = true;

    try {
        const location = await getUserLocation();

        currentState.lat = location.lat;
        currentState.lon = location.lon;
        currentState.city = location.city;
        currentState.country = location.country;

        saveRecentSearch(location.city, location.country, location.lat, location.lon);
        await loadWeatherData();

    } catch (error) {
        let errorMsg = 'Unable to retrieve your location.';
        if (error.code === 1) {
            errorMsg = 'Location access denied. Please enable location permissions in your browser settings.';
        } else if (error.code === 2) {
            errorMsg = 'Location information is unavailable. Please try again or search manually.';
        } else if (error.code === 3) {
            errorMsg = 'Location request timed out. Please try again or search manually.';
        }
        alert(errorMsg);
    } finally {
        elements.locationBtn.innerHTML = originalIcon;
        elements.locationBtn.disabled = false;
    }
}

// ==================== AUTO-LOCATION FOR NEW USERS ====================
async function autoDetectLocation() {
    // Only auto-detect for first-time users
    if (hasVisitedBefore) {
        return false;
    }

    try {
        const location = await getUserLocation();

        currentState.lat = location.lat;
        currentState.lon = location.lon;
        currentState.city = location.city;
        currentState.country = location.country;

        saveRecentSearch(location.city, location.country, location.lat, location.lon);

        // Mark as visited
        localStorage.setItem(HAS_VISITED_KEY, 'true');

        return true;
    } catch (error) {
        // If auto-location fails, use default
        localStorage.setItem(HAS_VISITED_KEY, 'true');
        return false;
    }
}

// ==================== DATA UPDATE FUNCTIONS ====================

function updateCurrentWeather(data) {
    const current = data.current;
    const daily = data.daily;

    // Update background based on weather condition
    updateBackground(current.weather_code, current.is_day);

    // Update day name
    elements.currentDayName.textContent = getDayName(new Date());

    // Update condition icon and text
    elements.conditionIcon.src = getWeatherIconUrl(current.weather_code, current.is_day, '4x');
    elements.conditionIcon.alt = getWeatherDescription(current.weather_code);
    elements.conditionText.textContent = getWeatherDescription(current.weather_code);

    // Update location
    elements.cityName.textContent = `${currentState.city}, ${currentState.country}`;

    // Update main temp
    elements.currentTemp.textContent = Math.round(current.temperature_2m);

    // Update feels like
    elements.feelsLike.textContent = Math.round(current.apparent_temperature);
}

function updateSideDetails(data) {
    const current = data.current;
    const daily = data.daily;

    // Humidity
    elements.humidity.textContent = `${current.relative_humidity_2m} %`;

    // Pressure
    elements.pressure.textContent = `${current.pressure_msl.toFixed(1)} hPa`;

    // Chance of Rain
    const rainProb = daily.precipitation_probability_max[0];
    elements.rainChance.textContent = `${rainProb || 0}%`;

    // Wind Speed
    elements.windSpeed.textContent = `${current.wind_speed_10m} km/h`;
}

function updateHourlyForecast(data) {
    const hourly = data.hourly;
    const now = new Date();

    let hourlyHTML = '';
    let count = 0;
    let foundCurrent = false;

    for (let i = 0; i < hourly.time.length && count < 12; i++) {
        const hourTime = new Date(hourly.time[i]);

        if (hourTime >= now || (hourTime.getHours() === now.getHours() && !foundCurrent)) {
            if (hourTime.getHours() === now.getHours()) foundCurrent = true;

            const isActive = count === 0;
            const temp = Math.round(hourly.temperature_2m[i]);
            const timeLabel = count === 0 ? 'Now' : formatHour(hourly.time[i]);

            hourlyHTML += `
                <div class="hourly-item ${isActive ? 'active' : ''}">
                    <div class="hour-time">${timeLabel}</div>
                    <div class="hour-temp">${temp}<span class="degree-small">°C</span></div>
                </div>
            `;
            count++;
        }
    }

    elements.hourlyContainer.innerHTML = hourlyHTML;
}

// ==================== RECENT SEARCHES ====================
function saveRecentSearch(city, country, lat, lon) {
    const search = { city, country, lat, lon, timestamp: Date.now() };

    currentState.recentSearches = currentState.recentSearches.filter(
        s => s.city.toLowerCase() !== city.toLowerCase()
    );

    currentState.recentSearches.unshift(search);

    if (currentState.recentSearches.length > CONFIG.MAX_RECENT_SEARCHES) {
        currentState.recentSearches = currentState.recentSearches.slice(0, CONFIG.MAX_RECENT_SEARCHES);
    }

    localStorage.setItem('recentSearches', JSON.stringify(currentState.recentSearches));
    renderRecentSearches();
}

function renderRecentSearches() {
    if (currentState.recentSearches.length === 0) {
        elements.recentList.innerHTML = '<span class="recent-tag" style="opacity:0.5;cursor:default;">No recent searches</span>';
        return;
    }

    elements.recentList.innerHTML = currentState.recentSearches.map(search => `
        <button class="recent-tag" data-lat="${search.lat}" data-lon="${search.lon}" 
                data-city="${search.city}" data-country="${search.country}">
            ${search.city}
        </button>
    `).join('');

    document.querySelectorAll('.recent-tag').forEach(btn => {
        btn.addEventListener('click', async () => {
            const lat = parseFloat(btn.dataset.lat);
            const lon = parseFloat(btn.dataset.lon);
            const city = btn.dataset.city;
            const country = btn.dataset.country;

            currentState.lat = lat;
            currentState.lon = lon;
            currentState.city = city;
            currentState.country = country;

            closeSearchOverlay();
            await loadWeatherData();
        });
    });
}

// ==================== MAIN LOAD FUNCTION ====================
async function loadWeatherData() {
    showLoading();

    try {
        const weatherData = await fetchWeatherData(currentState.lat, currentState.lon);

        currentState.weatherData = weatherData;

        // Update all UI sections
        updateCurrentWeather(weatherData);
        updateSideDetails(weatherData);
        updateHourlyForecast(weatherData);

        showWeather();

        // Add animation
        elements.weatherContent.classList.add('weather-update');
        setTimeout(() => elements.weatherContent.classList.remove('weather-update'), 600);

    } catch (error) {
        console.error('Error loading weather:', error);
        showError(error.message || 'Failed to load weather data. Please check your connection.');
    }
}

// ==================== SEARCH FUNCTIONALITY ====================
function openSearchOverlay() {
    elements.searchOverlay.classList.remove('hidden');
    elements.cityInput.value = '';
    elements.cityInput.focus();
    elements.searchError.classList.add('hidden');
    renderRecentSearches();
}

function closeSearchOverlay() {
    elements.searchOverlay.classList.add('hidden');
    elements.searchError.classList.add('hidden');
    elements.searchLoading.classList.add('hidden');
}

async function handleSearch() {
    const cityName = elements.cityInput.value.trim();

    if (!cityName) {
        elements.searchError.querySelector('span').textContent = 'Please enter a city name';
        elements.searchError.classList.remove('hidden');
        return;
    }

    elements.searchError.classList.add('hidden');
    elements.searchLoading.classList.remove('hidden');
    elements.searchBtn.disabled = true;

    try {
        const location = await getCoordinates(cityName);

        currentState.lat = location.lat;
        currentState.lon = location.lon;
        currentState.city = location.city;
        currentState.country = location.country;

        saveRecentSearch(location.city, location.country, location.lat, location.lon);

        closeSearchOverlay();
        await loadWeatherData();

    } catch (error) {
        elements.searchError.querySelector('span').textContent = 
            error.message === 'City not found' 
                ? 'City not found. Please try again.' 
                : 'Network error. Please try again.';
        elements.searchError.classList.remove('hidden');
    } finally {
        elements.searchLoading.classList.add('hidden');
        elements.searchBtn.disabled = false;
    }
}

// ==================== EVENT LISTENERS ====================

// Splash screen - with auto-location for new users
elements.getStartBtn.addEventListener('click', async () => {
    elements.splashScreen.classList.add('fade-out');

    // Try to auto-detect location for first-time users
    const autoLocated = await autoDetectLocation();

    setTimeout(() => {
        elements.splashScreen.classList.add('hidden');
        elements.mainApp.classList.remove('hidden');
        loadWeatherData();
    }, 600);
});

// Search
elements.searchToggle.addEventListener('click', openSearchOverlay);
elements.changeLocation.addEventListener('click', openSearchOverlay);
elements.closeSearch.addEventListener('click', closeSearchOverlay);
elements.searchBtn.addEventListener('click', handleSearch);

elements.cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});

elements.searchOverlay.addEventListener('click', (e) => {
    if (e.target === elements.searchOverlay) closeSearchOverlay();
});

// Retry
elements.retryBtn.addEventListener('click', loadWeatherData);

// Location button
elements.locationBtn.addEventListener('click', handleLocationClick);

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !elements.searchOverlay.classList.contains('hidden')) {
        closeSearchOverlay();
    }
    if (e.key === '/' && elements.searchOverlay.classList.contains('hidden')) {
        e.preventDefault();
        openSearchOverlay();
    }
});

// ==================== AUTO-REFRESH ====================
setInterval(() => {
    if (currentState.weatherData && elements.weatherContent.classList.contains('hidden') === false) {
        loadWeatherData();
    }
}, 10 * 60 * 1000);

// ==================== INITIALIZE ====================
renderRecentSearches();