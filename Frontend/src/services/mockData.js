// Demo data shaped exactly like the real endpoints described in the brief.
// Used only while MOCK_MODE is on (see services/api.js) so the dashboard
// is fully explorable before the frontend is wired to the live backend.

export const mockCurrentWeather = {
  location: {
    name: 'Peshawar',
    country: 'Pakistan',
    latitude: 34.0151,
    longitude: 71.5249,
  },
  weather: {
    current: {
      temperature_2m: 36.8,
      relative_humidity_2m: 49,
      apparent_temperature: 41.9,
      weather_code: 0,
      wind_speed_10m: 8.7,
      is_day: 1,
    },
    daily: {
      time: [
        '2026-08-29',
        '2026-08-30',
        '2026-08-31',
        '2026-09-01',
        '2026-09-02',
      ],
      weather_code: [0, 1, 3, 61, 2],
      temperature_2m_max: [39.2, 37.6, 34.1, 30.8, 33.4],
      temperature_2m_min: [26.4, 25.9, 24.2, 22.7, 23.9],
    },
  },
};

export const mockAirQuality = {
  location: {
    name: 'Peshawar',
    country: 'Pakistan',
    latitude: 34.0151,
    longitude: 71.5249,
  },
  airQuality: {
    current: {
      us_aqi: 78,
      pm2_5: 24.6,
      pm10: 41.2,
      ozone: 58.3,
      nitrogen_dioxide: 19.4,
      uv_index: 7.2,
    },
  },
};

export const mockSavedRecords = [
  {
    Id: 1,
    Location: 'Peshawar',
    Latitude: 34.0151,
    Longitude: 71.5249,
    StartDate: '2026-08-28',
    EndDate: '2026-08-30',
    Temperature: 36.8,
    CreatedAt: '2026-08-27T09:14:00Z',
    WeatherData: '',
  },
  {
    Id: 2,
    Location: 'Islamabad',
    Latitude: 33.6844,
    Longitude: 73.0479,
    StartDate: '2026-09-02',
    EndDate: '2026-09-05',
    Temperature: 31.2,
    CreatedAt: '2026-08-26T15:40:00Z',
    WeatherData: '',
  },
  {
    Id: 3,
    Location: 'Lahore',
    Latitude: 31.5497,
    Longitude: 74.3436,
    StartDate: '2026-09-10',
    EndDate: '2026-09-14',
    Temperature: 33.9,
    CreatedAt: '2026-08-24T11:02:00Z',
    WeatherData: '',
  },
];
