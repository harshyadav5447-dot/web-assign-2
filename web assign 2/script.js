const API_KEY = 'zpka_3bc12b2e8c2741e0a9bf9f627fc7935e_64d0d525';
    const BASE   = 'https://dataservice.accuweather.com';

    const options = {
      method: 'GET',
      headers: { Authorization: `Bearer ${API_KEY}` }
    };

    document.getElementById('cityInput').addEventListener('keydown', function(e) {
      if (e.key === 'Enter') getWeather();
    });

    async function getWeather() {
      const city = document.getElementById('cityInput').value.trim();
      if (!city) return;

      showLoading(true);
      hideError();
      hideCard();

      try {
        const locRes = await fetch(
          `${BASE}/locations/v1/cities/search?apikey=${API_KEY}&q=${encodeURIComponent(city)}`,
          options
        );

        if (!locRes.ok) {
          if (locRes.status === 401) throw new Error('Invalid API key. Please check your AccuWeather API key.');
          if (locRes.status === 403) throw new Error('API key does not have access to this resource.');
          if (locRes.status === 503) throw new Error('AccuWeather service is temporarily unavailable.');
          throw new Error(`Location lookup failed (HTTP ${locRes.status}).`);
        }

        const locData = await locRes.json();

        if (!locData || locData.length === 0) {
          throw new Error(`City "${city}" not found. Please try a different name.`);
        }

        const location    = locData[0];
        const locationKey = location.Key;
        const cityName    = location.LocalizedName;
        const countryName = location.Country.LocalizedName;
        const region      = location.AdministrativeArea.LocalizedName;

        const weatherRes = await fetch(
          `${BASE}/currentconditions/v1/${locationKey}?apikey=${API_KEY}&details=true`,
          options
        );

        if (!weatherRes.ok) {
          if (weatherRes.status === 401) throw new Error('Invalid API key. Please check your AccuWeather API key.');
          if (weatherRes.status === 403) throw new Error('API key does not have access to current conditions.');
          throw new Error(`Weather fetch failed (HTTP ${weatherRes.status}).`);
        }

        const weatherData = await weatherRes.json();

        if (!weatherData || weatherData.length === 0) {
          throw new Error('No weather data available for this location.');
        }

        const w = weatherData[0];

        document.getElementById('cityName').textContent     = cityName;
        document.getElementById('country').textContent      = `${region}, ${countryName}`;
        document.getElementById('weatherIcon').src          =
          `https://developer.accuweather.com/sites/default/files/${String(w.WeatherIcon).padStart(2, '0')}-s.png`;
        document.getElementById('weatherIcon').alt          = w.WeatherText;
        document.getElementById('temperature').textContent  = `${Math.round(w.Temperature.Metric.Value)}°C`;
        document.getElementById('description').textContent  = w.WeatherText;
        document.getElementById('humidity').textContent     = w.RelativeHumidity !== undefined ? `${w.RelativeHumidity}%` : 'N/A';
        document.getElementById('wind').textContent         = `${Math.round(w.Wind.Speed.Metric.Value)} km/h`;
        document.getElementById('feelsLike').textContent    = `${Math.round(w.RealFeelTemperature.Metric.Value)}°C`;
        document.getElementById('visibility').textContent   = `${w.Visibility.Metric.Value} km`;
        document.getElementById('cloudCover').textContent   = w.CloudCover !== undefined ? `${w.CloudCover}%` : 'N/A';
        document.getElementById('precipitation').textContent = w.HasPrecipitation ? (w.PrecipitationType || 'Yes') : 'None';

        showCard();
      } catch (err) {
        showError(err.message || 'Something went wrong. Please try again.');
      } finally {
        showLoading(false); 
      }
    }

    function showLoading(show) {
      document.getElementById('loading').style.display = show ? 'block' : 'none';
    }
    function showError(msg) {
      const el = document.getElementById('errorMsg');
      el.textContent = '⚠️ ' + msg;
      el.style.display = 'block';
    }
    function hideError() {
      document.getElementById('errorMsg').style.display = 'none';
    }
    function showCard() {
      document.getElementById('weatherCard').style.display = 'block';
    }
    function hideCard() {
      document.getElementById('weatherCard').style.display = 'none';
    }