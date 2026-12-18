import axios from "axios";

const baseUrl = "https://studies.cs.helsinki.fi/restcountries/api";

const getAll = (signal) =>
  axios.get(`${baseUrl}/all`, { signal, timeout: 15000 })
    .then((response) => response.data);

export default { getAll };