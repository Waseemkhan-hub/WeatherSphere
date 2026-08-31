# WeatherSphere

WeatherSphere is a weather dashboard for finding current conditions, a seven-day forecast, and air-quality information for a city or the user's current browser location. It also includes saved weather records backed by Microsoft SQL Server.

**Purpose:** PM Accelerator AI Engineer Intern technical assessment  
**Developer:** Muhammad Waseem

## PM Accelerator Project Context

This project was created as a technical assessment for the PM Accelerator AI Engineer Intern role. It demonstrates a React frontend, an Express REST API, external weather-data integrations, SQL Server persistence, and CRUD workflows.

## Technology Stack

- Frontend: React 18 with Vite
- Backend: Node.js with Express
- Database: Microsoft SQL Server
- Weather API: Open-Meteo (geocoding, forecast, and archive endpoints)
- Air quality API: Open-Meteo Air Quality API

## Features

- Search weather by city or location
- Use the browser's GPS-based current location
- View current weather conditions
- View a seven-day forecast
- View air-quality data
- Open the resolved location in Google Maps using its coordinates
- Save weather records
- Create, read, update, and delete saved weather records
- Export saved weather records as CSV
- Validation and error handling for searches, location access, API requests, and saved records
- Responsive interface

WeatherSphere retrieves real weather data through APIs rather than relying on static weather information. The frontend can also run in its included mock/demo mode when `VITE_MOCK_MODE` is not set to `false`.

## Backend REST API

The following routes are defined in `backend/server.js`:

| Method | Route | Description |
| --- | --- | --- |
| GET | `/` | API status message |
| GET | `/api/test-db` | Tests the SQL Server connection |
| GET | `/api/weather` | Returns all saved weather records |
| GET | `/api/weather/export/csv` | Exports saved weather records as CSV |
| POST | `/api/weather` | Retrieves weather for a location/date range and saves a record |
| GET | `/api/weather/id/:id` | Returns one saved weather record by ID |
| PUT | `/api/weather/:id` | Updates a saved weather record |
| DELETE | `/api/weather/:id` | Deletes a saved weather record |
| GET | `/api/weather/coordinates?latitude=:latitude&longitude=:longitude` | Returns current weather for coordinates and resolves a location name |
| GET | `/api/weather/:city` | Returns current weather and forecast for a city |
| GET | `/api/air-quality/:city` | Returns air-quality data for a city |

## Database and Persistence

Saved records are persisted in the SQL Server `WeatherRecords` table. The backend reads and writes fields including the location, coordinates, date range, calculated temperature, retrieved weather data, and creation timestamp. Its current connection configuration is in `backend/db.js` and uses a local SQL Server connection to the `WeatherAppDB` database with Windows trusted authentication and ODBC Driver 18 for SQL Server.

No database schema script is present in this repository. Before using the persistence routes, configure SQL Server and provide a `WeatherRecords` table compatible with the queries in `backend/server.js`.

## Project Structure

```text
WeatherApp/
├── Frontend/                 # React + Vite application
│   ├── src/
│   ├── .env.example
│   └── package.json
├── backend/                  # Express API and SQL Server connection
│   ├── db.js
│   ├── server.js
│   └── package.json
├── postman/                  # Postman workspace globals
├── .postman/                 # Postman resources
└── README.md
```

## Prerequisites

- Node.js and npm
- Microsoft SQL Server
- ODBC Driver 18 for SQL Server (used by the backend connection configuration)
- A browser that supports geolocation for the Current Location feature

## Installation and Running

### Frontend

```bash
cd Frontend
npm install
npm run dev
```

The Vite development server is configured to use port `5173`.

### Backend

```bash
cd backend
npm install
node server.js
```

The backend listens on port `5000`. When the frontend is using the live backend in development, its Vite proxy targets `http://localhost:5000` by default.

## Frontend Environment Variables

Copy `Frontend/.env.example` to `Frontend/.env` and set values appropriate for your environment. Do not commit secrets.

```bash
cd Frontend
copy .env.example .env
```

Available variables documented in the example file:

- `VITE_API_BASE_URL`: backend API base path or URL. It defaults to `/api`.
- `VITE_MOCK_MODE`: set to `false` to use the real backend; leave unset or set to `true` for the standalone mock/demo mode.

For local development, the Vite configuration also supports `VITE_API_PROXY_TARGET` to change the `/api` proxy target; it defaults to `http://localhost:5000`.

## Assessment Requirement Mapping

| Requirement | WeatherSphere implementation |
| --- | --- |
| Frontend assessment | React and Vite interface for searching, displaying weather, forecasts, air quality, saved records, and responsive layouts |
| Backend assessment | Express REST API in `backend/server.js` |
| CRUD | Create, list, retrieve by ID, update, and delete saved weather records |
| API integration | Open-Meteo geocoding, forecast/archive weather, and air-quality API calls; reverse geocoding for coordinate lookups |
| Data export | `GET /api/weather/export/csv` exports saved records as a CSV file |
| Error handling | Request validation, location/API errors, database error responses, and frontend validation/error states |

## Demo Video

Demo video URL will be added before submission.
