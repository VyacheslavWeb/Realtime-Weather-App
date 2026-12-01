// Переменные
const API_KEY = "ede78e3022d87546d1d3b7279f811096";
const airQualityIndexArr = ["Good", "Fair", "Moderate", "Poor", "Very Poor"];
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const headerInput = document.querySelector(".header__input");
const headerSearchBtn = document.querySelector(".header__btn--search");
const headerLocationBtn = document.querySelector(".header__btn--location");

const weekForecastUl = document.querySelector(".week-forecast__list");

const humidityParagraph = document.querySelector(".highlight--humidity .highlight__content p");
const pressureParagraph = document.querySelector(".highlight--pressure .highlight__content p");
const visibilityParagraph = document.querySelector(".highlight--visibility .highlight__content p");
const windSpeedParagraph = document.querySelector(".highlight--wind-speed .highlight__content p");
const feelsLikeParagraph = document.querySelector(".highlight--feels-like .highlight__content p");
const sunriseDiv = document.querySelector(".highlight__time-sunrise .highlight__content");
const sunsetDiv = document.querySelector(".highlight__time-sunset .highlight__content");

const todayWeatherUl = document.querySelector(".today-weather__list");

const currentWeatherDegreesParagraph = document.querySelector(".current-weather__degrees p");
const currentWeatherHazeDiv = document.querySelector(".current-weather__haze");
const currentWeatherDateParagraph = document.querySelector(".current-weather__date");
const currentWeatherLocationParagraph = document.querySelector(".current-weather__location");

// Функции
async function getWeatherDetails(name, lat, lon, country, state) {
    const FORECAST_API_URL = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
    const WHEATHER_API_URL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
    const AIR_POLLUTION_API_URL = `http://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
    
    await fetch(WHEATHER_API_URL).then(res => res.json()).then(data => {
        let date = new Date();
        currentWeatherDegreesParagraph.innerHTML = `${Math.trunc((data.main.temp - 273.15).toFixed(2))}&deg;C`;
        currentWeatherHazeDiv.innerHTML = `<span>${data.weather[0].description}</span>`;
        currentWeatherDateParagraph.innerHTML = `<i class="fa-light fa-calendar"></i> ${days[date.getDay()]}, ${date.getDate()}, ${months[date.getMonth()]}`;
        currentWeatherLocationParagraph.innerHTML = `<i class="fa-light fa-location-dot"></i> ${data.name}, ${country}`;

        let {sunrise, sunset} = data.sys;
        let {timezone, visibility} = data;
        let {humidity, pressure, feels_like} = data.main;
        let {speed} = data.wind;
        let sunriseTime = moment.utc(sunrise, "X").add(timezone, "seconds").format("hh:mm A");
        let sunsetTime = moment.utc(sunset, "X").add(timezone, "seconds").format("hh:mm A");
        sunriseDiv.innerHTML = `
            <span>Sunrise</span>
            <time datetime="${sunriseTime}">${sunriseTime}</time>
        `;
        sunsetDiv.innerHTML = `
            <span>Sunset</span>
            <time datetime="${sunsetTime}">${sunsetTime}</time>
        `;

        humidityParagraph.innerHTML = `${humidity}%`;
        pressureParagraph.innerHTML = `${pressure}hPA`;
        visibilityParagraph.innerHTML = `${visibility / 1000}km`;
        windSpeedParagraph.innerHTML = `${speed}m/s`;
        feelsLikeParagraph.innerHTML = `${(feels_like - 273.15).toFixed(2)}&deg;C`;
    }).catch(() => `Failed to get the weather :(`);
    
    await fetch(FORECAST_API_URL).then(res => res.json()).then(data => {
        let uniqueForecastDays = [];
        const weekForecast = data.list.filter(forecast => {
            let date = new Date(forecast.dt_txt).getDate();
            if(!uniqueForecastDays.includes(date)) return uniqueForecastDays.push(date);
        });
        
        weekForecastUl.innerHTML = "";
        for(let i = 1; i < weekForecast.length; i++) {
            let date = new Date(weekForecast[i].dt_txt);

            weekForecastUl.innerHTML += `
                <li class="week-forecast__item">
                    <div class="week-forecast__degrees">
                        <img src="https://openweathermap.org/img/wn/${weekForecast[i].weather[0].icon}.png">
                        <p>${Math.trunc((weekForecast[i].main.temp - 273.15).toFixed(2))}&deg;C</p>
                    </div>
                    <span class="week-forecast__item-date">${date.getDate()} ${months[date.getMonth()]}</span>
                    <span class="week-forecast__item-day">${days[date.getDay()]}</span>
                </li>
            `;
        };

        let todayForecast = data.list;
        todayWeatherUl.innerHTML = "";
        for(let i = 0; i < 8; i++) {
            let todayForecastDate = new Date(todayForecast[i].dt_txt);
            let hour = todayForecastDate.getHours();
            let dayPart = "PM";
            if(hour < 12) dayPart = "AM";
            if(hour === 0) hour = 12;
            if(hour > 12) hour = hour - 12;
            todayWeatherUl.innerHTML += `
                <li class="today-weather__item">
                    <time datetime="6:00" class="today-weather__time">${hour} ${dayPart}</time>
                    <img src="https://openweathermap.org/img/wn/${todayForecast[i].weather[0].icon}.png">
                    <span class="today-weather__degrees">${(todayForecast[i].main.temp - 273.15).toFixed(2)}&deg;C</span>
                </li>
            `;
        };
    }).catch(() => `Failed to get the forecast :(`);
    
    await fetch(AIR_POLLUTION_API_URL).then(res => res.json()).then(data => {
        let {co, no, no2, o3, so2, pm2_5, pm10, nh3} = data.list[0].components;
        const airQualityIndexComponentArr = [co, no, no2, o3, so2, pm2_5, pm10, nh3];
        const highlightMetricParagraphArr = document.querySelectorAll(".highlight-metric p");
        const highlightTopDiv = document.querySelector(".highlight__top");
        highlightMetricParagraphArr.forEach((el, ind) => el.innerHTML = `${airQualityIndexComponentArr[ind]}`);
        highlightTopDiv.innerHTML = `
            <h3 class="highlight__title">Air Quality Index</h3>
            <span class="highlight__mark highlight__mark--${data.list[0].main.aqi}">${airQualityIndexArr[data.list[0].main.aqi - 1]}</span>
        `;
    }).catch(() => `Failed to get air quality index :(`);
};
async function getCityCoordinates(cityName) {
    if(!cityName) {
        alert(`Enter a city name`);
        return;
    };

    const response = await fetch(`http://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=5&appid=${API_KEY}`);
    if(!response.ok) alert(`HTTP Error: ${response.status}`);

    const data = await response.json();
    if(data.length === 0) alert(`Failed to get coordinates of ${cityName} :(`);
    
    let {name, lat, lon, country, state} = data[0];
    getWeatherDetails(name, lat, lon, country, state);
};
async function getUserGeolocation(REVERSE_GEOCODING_API, latitude, longitude) {
    await fetch(REVERSE_GEOCODING_API).then(res => res.json()).then(data => {
        let {name, country, state} = data[0];
        getWeatherDetails(name, latitude, longitude, country, state);
    }).catch(() => alert(`Failed to get your coordinates :(`));
}
async function getUserCoordinates() {
    navigator.geolocation.getCurrentPosition(position => {
        let {latitude, longitude} = position.coords;
        getUserGeolocation(`http://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`, latitude, longitude);
    }, error => {
        if(error.code === error.PERMISSION_DENIED) alert("Geolocation permission denied. Please reset location permission to grant access again");
    });
};

// Обработчики событий
window.addEventListener("load", () => {
    getCityCoordinates("London");
    getUserCoordinates();
});
headerSearchBtn.addEventListener("click", () => getCityCoordinates(headerInput.value.trim()));
headerLocationBtn.addEventListener("click", () => getUserCoordinates());
headerInput.addEventListener("keyup", (e) => {
    if(e.key === "Enter") getCityCoordinates(headerInput.value.trim());
});