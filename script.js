const apiKey = 'd6e17ac81fmsh3c67bb2bd966b1ep1177dajsnf7d768f92566';
const apiHost = 'weatherapi-com.p.rapidapi.com';

// 1. Fetch Main Weather for Cards
async function getWeather(cityName) {
  const location = encodeURIComponent(cityName);
  const url = `https://weatherapi-com.p.rapidapi.com/current.json?q=${location}`;

  const options = {
    method: 'GET',
    headers: {
      'x-rapidapi-key': apiKey,
      'x-rapidapi-host': apiHost
    }
  };

  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(`City "${cityName}" not found.`);
    }

    const data = await response.json();

    // Update Header
    document.getElementById('city-name').innerText = `${data.location.name}, ${data.location.country}`;

    // Card 1: Temperature
    document.getElementById('temperature').innerText = data.current.temp_c;
    document.getElementById('temperature-main').innerText = data.current.temp_c;
    document.getElementById('temperature-fahrenheit').innerText = data.current.temp_f;
    document.getElementById('feels-like').innerText = data.current.feelslike_c;
    document.getElementById('weather-icon').src = `https:${data.current.condition.icon}`;

    // Card 2: Conditions
    document.getElementById('condition').innerText = data.current.condition.text;
    document.getElementById('condition-main').innerText = data.current.condition.text;
    document.getElementById('humidity').innerText = data.current.humidity;
    document.getElementById('wind').innerText = data.current.wind_kph;
    document.getElementById('pressure').innerText = data.current.pressure_mb;

    // Card 3: Overview
    document.getElementById('last-updated').innerText = data.current.last_updated;
    document.getElementById('local-time').innerText = data.location.localtime;
    document.getElementById('uv-index').innerText = data.current.uv;
    document.getElementById('precipitation').innerText = data.current.precip_mm;

  } catch (error) {
    alert(error.message);
  }
}

// 2. Fetch and Populate Row in Table
async function fetchTableCity(cityName) {
  const location = encodeURIComponent(cityName);
  const url = `https://weatherapi-com.p.rapidapi.com/current.json?q=${location}`;

  const options = {
    method: 'GET',
    headers: {
      'x-rapidapi-key': apiKey,
      'x-rapidapi-host': apiHost
    }
  };

  try {
    const response = await fetch(url, options);
    if (!response.ok) return;

    const data = await response.json();
    const tableBody = document.getElementById('otherCitiesBody');

    const rowHTML = `
      <tr>
        <th scope="row" class="text-start">${data.location.name}, ${data.location.country}</th>
        <td>${data.current.temp_c}°C</td>
        <td>${data.current.temp_f}°F</td>
        <td>${data.current.feelslike_c}°C</td>
        <td><img src="https:${data.current.condition.icon}" width="30" height="30"/></td>
        <td>${data.current.condition.text}</td>
        <td>${data.current.humidity}%</td>
        <td>${data.current.wind_kph} km/h</td>
        <td>${data.current.pressure_mb} mb</td>
        <td>${data.current.precip_mm} mm</td>
        <td>${data.current.uv}</td>
        <td>${data.location.localtime}</td>
        <td>${data.current.last_updated}</td>
      </tr>
    `;

    tableBody.innerHTML += rowHTML;
  } catch (err) {
    console.error('Table fetch error:', err);
  }
}

// -------------------------------------------------------------
// EVENT LISTENERS & INITIAL LOAD
// -------------------------------------------------------------

// Form submission handler
document.getElementById('searchForm').addEventListener('submit', (e) => {
  e.preventDefault(); // Prevents page refresh
  const city = document.getElementById('cityInput').value.trim();
  if (city) {
    getWeather(city);
  }
});

// Dropdown item click handlers
document.querySelectorAll('.dropdown-city').forEach((item) => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    getWeather(e.target.innerText);
  });
});

// On page load: Fetch default city for cards & populate table
getWeather('Delhi, India');

// Load common cities into the table
const commonCities = ['Shanghai', 'Lucknow', 'Kolkata'];
commonCities.forEach(city => fetchTableCity(city));