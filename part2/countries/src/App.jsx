import { useEffect, useState } from "react";
import countryService from "./services/countries";
import weatherService from "./services/weather";

const describeWeather = (code) => {
  if (code === 0) return ["Clear sky", "☀️"];
  if (code === 1) return ["Mainly clear", "🌤️"];
  if (code === 2) return ["Partly cloudy", "⛅"];
  if (code === 3) return ["Overcast", "☁️"];
  if ([45, 48].includes(code)) return ["Fog", "🌫️"];
  if ([51, 53, 55, 56, 57].includes(code)) return ["Drizzle", "🌦️"];
  if ([61, 63, 65, 66, 67].includes(code)) return ["Rain", "🌧️"];
  if ([71, 73, 75, 77].includes(code)) return ["Snow", "❄️"];
  if ([80, 81, 82].includes(code)) return ["Rain showers", "🌧️"];
  if ([85, 86].includes(code)) return ["Snow showers", "🌨️"];
  if ([95, 96, 99].includes(code)) return ["Thunderstorm", "⛈️"];
  return ["Unknown weather conditions", ""];
};

const Weather = ({ capital, latitude, longitude }) => {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");

  const hasCoordinates =
    Number.isFinite(latitude) && Number.isFinite(longitude);

  useEffect(() => {
    if (!hasCoordinates) return;

    const controller = new AbortController();

    weatherService.getCurrent(
      latitude,
      longitude,
      controller.signal
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setWeather(data.current);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Could not retrieve weather information.");
        }
      });

    return () => controller.abort();
  }, [latitude, longitude, hasCoordinates]);

  if (!capital) return null;

  return (
    <section>
      <h2>Weather in {capital}</h2>

      {!hasCoordinates ? (
        <p>Capital coordinates are unavailable.</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : !weather ? (
        <p role="status">Loading weather...</p>
      ) : (
        <>
          <p>temperature {weather.temperature_2m} °C</p>

          <p>
            <span aria-hidden="true" className="weather-icon">
              {describeWeather(weather.weather_code)[1]}
            </span>
            {" "}
            {describeWeather(weather.weather_code)[0]}
          </p>

          <p>wind {weather.wind_speed_10m} m/s</p>

          <small>
            Weather data by{" "}
            <a href="https://open-meteo.com/">Open-Meteo</a>
          </small>
        </>
      )}
    </section>
  );
};

const Country = ({ country }) => {
  const capital = country.capital?.[0];
  const [latitude, longitude] = country.capitalInfo?.latlng ?? [];

  return (
    <article>
      <h1>{country.name.common}</h1>
      <p>capital {country.capital?.join(", ") || "Not available"}</p>
      <p>area {country.area ?? "Not available"} km²</p>

      <h3>languages:</h3>

      <ul>
        {Object.entries(country.languages ?? {}).map(([code, language]) => (
          <li key={code}>{language}</li>
        ))}
      </ul>

      {country.flags?.png && (
        <img
          className="flag"
          src={country.flags.png}
          alt={country.flags.alt || `Flag of ${country.name.common}`}
        />
      )}

      <Weather
        key={`${country.name.common}-${latitude}-${longitude}`}
        capital={capital}
        latitude={latitude}
        longitude={longitude}
      />
    </article>
  );
};

const Countries = ({ countries, selected, onShow, query }) => {
  if (!query.trim()) {
    return <p>Enter a country name.</p>;
  }

  if (selected) {
    return <Country country={selected} />;
  }

  if (countries.length > 10) {
    return <p>Too many matches, specify another filter</p>;
  }

  if (countries.length === 0) {
    return <p>No matching countries.</p>;
  }

  if (countries.length === 1) {
    return <Country country={countries[0]} />;
  }

  return (
    <div>
      {countries.map((country) => (
        <div key={country.cca3 ?? country.name.common}>
          {country.name.common}{" "}
          <button
            type="button"
            aria-label={`show ${country.name.common}`}
            onClick={() => onShow(country)}
          >
            show
          </button>
        </div>
      ))}
    </div>
  );
};

const App = () => {
  const [countries, setCountries] = useState([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    countryService.getAll(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setCountries(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Could not load countries. Reload to retry.");
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  const handleQueryChange = (event) => {
    setQuery(event.target.value);
    setSelected(null);
  };

  const normalizedQuery = query.trim().toLowerCase();

  const matches = countries.filter((country) =>
    country.name.common.toLowerCase().includes(normalizedQuery)
  );

  return (
    <main>
      <label>
        find countries{" "}
        <input value={query} onChange={handleQueryChange} />
      </label>

      {loading ? (
        <p role="status">Loading countries...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <Countries
          countries={matches}
          selected={selected}
          onShow={setSelected}
          query={query}
        />
      )}
    </main>
  );
};

export default App;