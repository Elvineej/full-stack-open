import axios from "axios";

const baseUrl = "https://api.open-meteo.com/v1/forecast";

const getCurrent = (latitude, longitude, signal) =>
  axios.get(baseUrl, {
    signal,
    timeout: 15000,
    params: {
      latitude,
      longitude,
      current: "temperature_2m,weather_code,wind_speed_10m",
      temperature_unit: "celsius",
      wind_speed_unit: "ms",
      timezone: "auto",
    },
  }).then((response) => response.data);

export default { getCurrent };