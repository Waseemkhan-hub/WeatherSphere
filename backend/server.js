const express = require("express");
const cors = require("cors");
const axios = require("axios");
const { sql, poolPromise } = require("./db");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());


// =====================================================
// TEST ROUTE
// =====================================================

app.get("/", (req, res) => {
    res.json({
        message: "Weather App API is running"
    });
});


// =====================================================
// TEST SQL SERVER CONNECTION
// =====================================================

app.get("/api/test-db", async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool
            .request()
            .query("SELECT 1 AS test");

        res.json({
            message: "Database connected successfully",
            result: result.recordset
        });

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            message: "Database connection failed",
            error: error.message
        });
    }
});


// =====================================================
// GET ALL WEATHER RECORDS
// =====================================================

app.get("/api/weather", async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool
            .request()
            .query(`
                SELECT *
                FROM WeatherRecords
                ORDER BY CreatedAt DESC
            `);

        res.json(result.recordset);

    } catch (error) {
        console.error(
            "Error fetching weather records:",
            error.message
        );

        res.status(500).json({
            error: "Failed to fetch weather records"
        });
    }
});


// =====================================================
// EXPORT WEATHER RECORDS AS CSV
// =====================================================

app.get("/api/weather/export/csv", async (req, res) => {
    try {

        const pool =
            await poolPromise;

        const result =
            await pool
                .request()
                .query(`
                    SELECT
                        Id,
                        Location,
                        Latitude,
                        Longitude,
                        StartDate,
                        EndDate,
                        Temperature,
                        CreatedAt
                    FROM WeatherRecords
                    ORDER BY CreatedAt DESC
                `);


        // -------------------------------------------------
        // CSV header
        // -------------------------------------------------

        let csv =
            "Id,Location,Latitude,Longitude,StartDate,EndDate,Temperature,CreatedAt\n";


        // -------------------------------------------------
        // Convert each database row to CSV
        // -------------------------------------------------

        result.recordset.forEach(record => {

            const row = [
                record.Id,
                `"${String(record.Location).replace(/"/g, '""')}"`,
                record.Latitude,
                record.Longitude,
                record.StartDate
                    .toISOString()
                    .split("T")[0],
                record.EndDate
                    .toISOString()
                    .split("T")[0],
                record.Temperature ?? "",
                record.CreatedAt
                    .toISOString()
            ];


            csv += row.join(",") + "\n";
        });


        // -------------------------------------------------
        // Send CSV file
        // -------------------------------------------------

        res.setHeader(
            "Content-Type",
            "text/csv"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=weather-records.csv"
        );


        res.send(csv);


    } catch (error) {

        console.error(
            "CSV export error:",
            error.message
        );

        res.status(500).json({
            message:
                "Failed to export weather records"
        });
    }
});


// =====================================================
// CREATE WEATHER RECORD
// =====================================================

app.post("/api/weather", async (req, res) => {
    try {

        const {
            Location,
            StartDate,
            EndDate
        } = req.body;


        // -------------------------------------------------
        // Validate required fields
        // -------------------------------------------------

        if (!Location || !StartDate || !EndDate) {
            return res.status(400).json({
                message:
                    "Location, StartDate and EndDate are required"
            });
        }


        // -------------------------------------------------
        // Validate date format
        // -------------------------------------------------

        const dateRegex =
            /^\d{4}-\d{2}-\d{2}$/;


        if (
            !dateRegex.test(StartDate) ||
            !dateRegex.test(EndDate)
        ) {
            return res.status(400).json({
                message:
                    "Dates must use YYYY-MM-DD format"
            });
        }


        // -------------------------------------------------
        // Validate date range
        // -------------------------------------------------

        const start =
            new Date(`${StartDate}T00:00:00`);

        const end =
            new Date(`${EndDate}T00:00:00`);


        if (
            isNaN(start.getTime()) ||
            isNaN(end.getTime())
        ) {
            return res.status(400).json({
                message:
                    "Invalid date"
            });
        }


        if (start > end) {
            return res.status(400).json({
                message:
                    "StartDate cannot be later than EndDate"
            });
        }


        // -------------------------------------------------
        // Find location
        // -------------------------------------------------

        const geoResponse =
            await axios.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                {
                    params: {
                        name: Location,
                        count: 1,
                        language: "en",
                        format: "json"
                    }
                }
            );


        if (
            !geoResponse.data.results ||
            geoResponse.data.results.length === 0
        ) {
            return res.status(404).json({
                message:
                    "Location not found. Please enter a valid city or location."
            });
        }


        const location =
            geoResponse.data.results[0];


        const latitude =
            location.latitude;

        const longitude =
            location.longitude;

        const resolvedLocation =
            `${location.name}, ${location.country}`;


        // -------------------------------------------------
        // Today's date
        // -------------------------------------------------

        const today =
            new Date();

        const todayString =
            today.toISOString().split("T")[0];


        let weatherData = {};
        let temperatureValues = [];


        // =================================================
        // PAST DATES
        // =================================================

        if (EndDate < todayString) {

            const historicalResponse =
                await axios.get(
                    "https://archive-api.open-meteo.com/v1/archive",
                    {
                        params: {
                            latitude,
                            longitude,
                            start_date: StartDate,
                            end_date: EndDate,
                            daily:
                                "temperature_2m_max,temperature_2m_min,weather_code",
                            timezone: "auto"
                        }
                    }
                );


            weatherData =
                historicalResponse.data;


            if (
                weatherData.daily &&
                weatherData.daily.temperature_2m_max
            ) {

                for (
                    let i = 0;
                    i <
                    weatherData.daily.temperature_2m_max.length;
                    i++
                ) {

                    const max =
                        weatherData.daily.temperature_2m_max[i];

                    const min =
                        weatherData.daily.temperature_2m_min[i];


                    if (
                        max !== null &&
                        min !== null
                    ) {
                        temperatureValues.push(
                            (max + min) / 2
                        );
                    }
                }
            }

        }


        // =================================================
        // TODAY / FUTURE
        // =================================================

        else if (StartDate >= todayString) {

            const forecastResponse =
                await axios.get(
                    "https://api.open-meteo.com/v1/forecast",
                    {
                        params: {
                            latitude,
                            longitude,
                            start_date: StartDate,
                            end_date: EndDate,
                            daily:
                                "temperature_2m_max,temperature_2m_min,weather_code",
                            timezone: "auto"
                        }
                    }
                );


            weatherData =
                forecastResponse.data;


            if (
                weatherData.daily &&
                weatherData.daily.temperature_2m_max
            ) {

                for (
                    let i = 0;
                    i <
                    weatherData.daily.temperature_2m_max.length;
                    i++
                ) {

                    const max =
                        weatherData.daily.temperature_2m_max[i];

                    const min =
                        weatherData.daily.temperature_2m_min[i];


                    if (
                        max !== null &&
                        min !== null
                    ) {
                        temperatureValues.push(
                            (max + min) / 2
                        );
                    }
                }
            }

        }


        // =================================================
        // MIXED PAST + FUTURE
        // =================================================

        else {

            const yesterday =
                new Date(today);

            yesterday.setDate(
                yesterday.getDate() - 1
            );


            const yesterdayString =
                yesterday.toISOString().split("T")[0];


            const historicalResponse =
                await axios.get(
                    "https://archive-api.open-meteo.com/v1/archive",
                    {
                        params: {
                            latitude,
                            longitude,
                            start_date: StartDate,
                            end_date: yesterdayString,
                            daily:
                                "temperature_2m_max,temperature_2m_min,weather_code",
                            timezone: "auto"
                        }
                    }
                );


            const forecastResponse =
                await axios.get(
                    "https://api.open-meteo.com/v1/forecast",
                    {
                        params: {
                            latitude,
                            longitude,
                            start_date: todayString,
                            end_date: EndDate,
                            daily:
                                "temperature_2m_max,temperature_2m_min,weather_code",
                            timezone: "auto"
                        }
                    }
                );


            weatherData = {
                historical:
                    historicalResponse.data,

                forecast:
                    forecastResponse.data
            };


            // Historical temperatures
            if (
                historicalResponse.data.daily &&
                historicalResponse.data.daily.temperature_2m_max
            ) {

                for (
                    let i = 0;
                    i <
                    historicalResponse.data.daily.temperature_2m_max.length;
                    i++
                ) {

                    const max =
                        historicalResponse.data.daily.temperature_2m_max[i];

                    const min =
                        historicalResponse.data.daily.temperature_2m_min[i];


                    if (
                        max !== null &&
                        min !== null
                    ) {
                        temperatureValues.push(
                            (max + min) / 2
                        );
                    }
                }
            }


            // Forecast temperatures
            if (
                forecastResponse.data.daily &&
                forecastResponse.data.daily.temperature_2m_max
            ) {

                for (
                    let i = 0;
                    i <
                    forecastResponse.data.daily.temperature_2m_max.length;
                    i++
                ) {

                    const max =
                        forecastResponse.data.daily.temperature_2m_max[i];

                    const min =
                        forecastResponse.data.daily.temperature_2m_min[i];


                    if (
                        max !== null &&
                        min !== null
                    ) {
                        temperatureValues.push(
                            (max + min) / 2
                        );
                    }
                }
            }
        }


        // -------------------------------------------------
        // Calculate average temperature
        // -------------------------------------------------

        let averageTemperature = null;


        if (temperatureValues.length > 0) {

            const total =
                temperatureValues.reduce(
                    (sum, value) => sum + value,
                    0
                );


            averageTemperature =
                Number(
                    (
                        total /
                        temperatureValues.length
                    ).toFixed(2)
                );
        }


        // -------------------------------------------------
        // Save to SQL Server
        // -------------------------------------------------

        const pool =
            await poolPromise;


        const result =
            await pool
                .request()
                .input(
                    "Location",
                    sql.NVarChar(200),
                    resolvedLocation
                )
                .input(
                    "Latitude",
                    sql.Float,
                    latitude
                )
                .input(
                    "Longitude",
                    sql.Float,
                    longitude
                )
                .input(
                    "StartDate",
                    sql.Date,
                    StartDate
                )
                .input(
                    "EndDate",
                    sql.Date,
                    EndDate
                )
                .input(
                    "Temperature",
                    sql.Float,
                    averageTemperature
                )
                .input(
                    "WeatherData",
                    sql.NVarChar(sql.MAX),
                    JSON.stringify(weatherData)
                )
                .query(`
                    INSERT INTO WeatherRecords
                    (
                        Location,
                        Latitude,
                        Longitude,
                        StartDate,
                        EndDate,
                        Temperature,
                        WeatherData
                    )
                    OUTPUT INSERTED.*
                    VALUES
                    (
                        @Location,
                        @Latitude,
                        @Longitude,
                        @StartDate,
                        @EndDate,
                        @Temperature,
                        @WeatherData
                    )
                `);


        res.status(201).json({
            message:
                "Weather data retrieved and saved successfully",

            record:
                result.recordset[0]
        });


    } catch (error) {

        console.error(
            "Error creating weather record:",
            error.message
        );

        res.status(500).json({
            message:
                "Failed to retrieve and save weather data",

            error:
                error.message
        });
    }
});


// =====================================================
// GET ONE WEATHER RECORD BY ID
// =====================================================

app.get("/api/weather/id/:id", async (req, res) => {

    try {

        const id =
            parseInt(req.params.id);


        if (isNaN(id)) {
            return res.status(400).json({
                message:
                    "ID must be a valid number"
            });
        }


        const pool =
            await poolPromise;


        const result =
            await pool
                .request()
                .input(
                    "Id",
                    sql.Int,
                    id
                )
                .query(`
                    SELECT *
                    FROM WeatherRecords
                    WHERE Id = @Id
                `);


        if (result.recordset.length === 0) {
            return res.status(404).json({
                message:
                    "Weather record not found"
            });
        }


        res.json(
            result.recordset[0]
        );


    } catch (error) {

        console.error(
            "Error fetching weather record:",
            error.message
        );

        res.status(500).json({
            error:
                "Failed to fetch weather record"
        });
    }
});


// =====================================================
// UPDATE WEATHER RECORD
// =====================================================

app.put("/api/weather/:id", async (req, res) => {

    try {

        const id =
            parseInt(req.params.id);


        if (isNaN(id)) {
            return res.status(400).json({
                message:
                    "ID must be a valid number"
            });
        }


        const {
            Location,
            StartDate,
            EndDate
        } = req.body;


        // -------------------------------------------------
        // Validate required fields
        // -------------------------------------------------

        if (
            !Location ||
            !StartDate ||
            !EndDate
        ) {
            return res.status(400).json({
                message:
                    "Location, StartDate and EndDate are required"
            });
        }


        // -------------------------------------------------
        // Validate date format
        // -------------------------------------------------

        const dateRegex =
            /^\d{4}-\d{2}-\d{2}$/;


        if (
            !dateRegex.test(StartDate) ||
            !dateRegex.test(EndDate)
        ) {
            return res.status(400).json({
                message:
                    "Dates must use YYYY-MM-DD format"
            });
        }


        // -------------------------------------------------
        // Validate date range
        // -------------------------------------------------

        const start =
            new Date(`${StartDate}T00:00:00`);

        const end =
            new Date(`${EndDate}T00:00:00`);


        if (
            isNaN(start.getTime()) ||
            isNaN(end.getTime())
        ) {
            return res.status(400).json({
                message:
                    "Invalid date"
            });
        }


        if (start > end) {
            return res.status(400).json({
                message:
                    "StartDate cannot be later than EndDate"
            });
        }


        // -------------------------------------------------
        // Verify location
        // -------------------------------------------------

        const geoResponse =
            await axios.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                {
                    params: {
                        name: Location,
                        count: 1,
                        language: "en",
                        format: "json"
                    }
                }
            );


        if (
            !geoResponse.data.results ||
            geoResponse.data.results.length === 0
        ) {
            return res.status(404).json({
                message:
                    "Location not found. Please enter a valid location."
            });
        }


        const location =
            geoResponse.data.results[0];


        const latitude =
            location.latitude;

        const longitude =
            location.longitude;

        const resolvedLocation =
            `${location.name}, ${location.country}`;


        // -------------------------------------------------
        // Get fresh weather data
        // -------------------------------------------------

        const weatherResponse =
            await axios.get(
                "https://api.open-meteo.com/v1/forecast",
                {
                    params: {
                        latitude,
                        longitude,
                        start_date: StartDate,
                        end_date: EndDate,
                        daily:
                            "temperature_2m_max,temperature_2m_min,weather_code",
                        timezone: "auto"
                    }
                }
            );


        const weatherData =
            weatherResponse.data;


        // -------------------------------------------------
        // Calculate average temperature
        // -------------------------------------------------

        let averageTemperature = null;


        if (
            weatherData.daily &&
            weatherData.daily.temperature_2m_max
        ) {

            const maxTemps =
                weatherData.daily.temperature_2m_max;

            const minTemps =
                weatherData.daily.temperature_2m_min;


            let total = 0;
            let count = 0;


            for (
                let i = 0;
                i < maxTemps.length;
                i++
            ) {

                const max =
                    maxTemps[i];

                const min =
                    minTemps[i];


                if (
                    max !== null &&
                    min !== null
                ) {

                    total +=
                        (max + min) / 2;

                    count++;
                }
            }


            if (count > 0) {

                averageTemperature =
                    Number(
                        (
                            total / count
                        ).toFixed(2)
                    );
            }
        }


        // -------------------------------------------------
        // Update database
        // -------------------------------------------------

        const pool =
            await poolPromise;


        const result =
            await pool
                .request()
                .input(
                    "Id",
                    sql.Int,
                    id
                )
                .input(
                    "Location",
                    sql.NVarChar(200),
                    resolvedLocation
                )
                .input(
                    "Latitude",
                    sql.Float,
                    latitude
                )
                .input(
                    "Longitude",
                    sql.Float,
                    longitude
                )
                .input(
                    "StartDate",
                    sql.Date,
                    StartDate
                )
                .input(
                    "EndDate",
                    sql.Date,
                    EndDate
                )
                .input(
                    "Temperature",
                    sql.Float,
                    averageTemperature
                )
                .input(
                    "WeatherData",
                    sql.NVarChar(sql.MAX),
                    JSON.stringify(weatherData)
                )
                .query(`
                    UPDATE WeatherRecords
                    SET
                        Location = @Location,
                        Latitude = @Latitude,
                        Longitude = @Longitude,
                        StartDate = @StartDate,
                        EndDate = @EndDate,
                        Temperature = @Temperature,
                        WeatherData = @WeatherData
                    OUTPUT INSERTED.*
                    WHERE Id = @Id
                `);


        if (result.recordset.length === 0) {
            return res.status(404).json({
                message:
                    "Weather record not found"
            });
        }


        res.json({
            message:
                "Weather record updated successfully",

            record:
                result.recordset[0]
        });


    } catch (error) {

        console.error(
            "Error updating weather record:",
            error.message
        );

        res.status(500).json({
            error:
                "Failed to update weather record"
        });
    }
});


// =====================================================
// DELETE WEATHER RECORD
// =====================================================

app.delete("/api/weather/:id", async (req, res) => {

    try {

        const id =
            parseInt(req.params.id);


        if (isNaN(id)) {
            return res.status(400).json({
                message:
                    "ID must be a valid number"
            });
        }


        const pool =
            await poolPromise;


        const result =
            await pool
                .request()
                .input(
                    "Id",
                    sql.Int,
                    id
                )
                .query(`
                    DELETE FROM WeatherRecords
                    OUTPUT DELETED.*
                    WHERE Id = @Id
                `);


        if (result.recordset.length === 0) {
            return res.status(404).json({
                message:
                    "Weather record not found"
            });
        }


        res.json({
            message:
                "Weather record deleted successfully",

            record:
                result.recordset[0]
        });


    } catch (error) {

        console.error(
            "Error deleting weather record:",
            error.message
        );

        res.status(500).json({
            error:
                "Failed to delete weather record"
        });
    }
});


// =====================================================
// GET CURRENT WEATHER BY COORDINATES
// =====================================================

app.get("/api/weather/coordinates", async (req, res) => {

    try {

        const latitude = Number(req.query.latitude);
        const longitude = Number(req.query.longitude);

        if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
        ) {
            return res.status(400).json({
                message:
                    "Latitude must be between -90 and 90, and longitude must be between -180 and 180"
            });
        }

        const [weatherResponse, geocodeResponse] = await Promise.all([
            axios.get(
                "https://api.open-meteo.com/v1/forecast",
                {
                    params: {
                        latitude,
                        longitude,
                        current:
                            "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
                        daily:
                            "weather_code,temperature_2m_max,temperature_2m_min",
                        timezone:
                            "auto"
                    }
                }
            ),
            axios.get(
                "https://nominatim.openstreetmap.org/reverse",
                {
                    params: {
                        lat: latitude,
                        lon: longitude,
                        format: "jsonv2",
                        addressdetails: 1
                    },
                    headers: {
                        "User-Agent": "WeatherSphere/1.0"
                    }
                }
            )
        ]);

        const address = geocodeResponse.data.address || {};
        const name =
            address.city ||
            address.town ||
            address.village ||
            address.municipality ||
            address.county ||
            address.state;

        if (!name || !address.country) {
            return res.status(404).json({
                message:
                    "Location could not be identified from these coordinates"
            });
        }

        res.json({

            location: {
                name,
                country:
                    address.country,
                latitude,
                longitude
            },

            weather:
                weatherResponse.data
        });


    } catch (error) {

        console.error(
            "Coordinate weather API error:",
            error.message
        );

        res.status(500).json({
            message:
                "Unable to retrieve weather data"
        });
    }
});

// =====================================================
// GET CURRENT WEATHER BY CITY
// =====================================================

app.get("/api/weather/:city", async (req, res) => {

    try {

        const city =
            req.params.city;


        const geoResponse =
            await axios.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                {
                    params: {
                        name: city,
                        count: 1,
                        language: "en",
                        format: "json"
                    }
                }
            );


        if (
            !geoResponse.data.results ||
            geoResponse.data.results.length === 0
        ) {
            return res.status(404).json({
                message:
                    "Location not found"
            });
        }


        const location =
            geoResponse.data.results[0];


        const weatherResponse =
            await axios.get(
                "https://api.open-meteo.com/v1/forecast",
                {
                    params: {
                        latitude:
                            location.latitude,

                        longitude:
                            location.longitude,

                        current:
                            "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",

                        daily:
                            "weather_code,temperature_2m_max,temperature_2m_min",

                        timezone:
                            "auto"
                    }
                }
            );


        res.json({

            location: {
                name:
                    location.name,

                country:
                    location.country,

                latitude:
                    location.latitude,

                longitude:
                    location.longitude
            },

            weather:
                weatherResponse.data
        });


    } catch (error) {

        console.error(
            "Weather API error:",
            error.message
        );

        res.status(500).json({
            message:
                "Unable to retrieve weather data"
        });
    }
});

// =====================================================
// AIR QUALITY API
// =====================================================

app.get("/api/air-quality/:city", async (req, res) => {
    try {
        const city = req.params.city;

        // Find the city's coordinates
        const geoResponse = await axios.get(
            "https://geocoding-api.open-meteo.com/v1/search",
            {
                params: {
                    name: city,
                    count: 1,
                    language: "en",
                    format: "json"
                }
            }
        );

        if (
            !geoResponse.data.results ||
            geoResponse.data.results.length === 0
        ) {
            return res.status(404).json({
                message: "Location not found"
            });
        }

        const location = geoResponse.data.results[0];

        // Get air quality using the coordinates
        const airQualityResponse = await axios.get(
            "https://air-quality-api.open-meteo.com/v1/air-quality",
            {
                params: {
                    latitude: location.latitude,
                    longitude: location.longitude,
                    current:
                        "us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,uv_index",
                    timezone: "auto"
                }
            }
        );

        res.json({
            location: {
                name: location.name,
                country: location.country,
                latitude: location.latitude,
                longitude: location.longitude
            },
            airQuality: airQualityResponse.data
        });

    } catch (error) {
        console.error(
            "Air Quality API error:",
            error.message
        );

        res.status(500).json({
            message: "Unable to retrieve air quality data"
        });
    }
});

// =====================================================
// START SERVER
// =====================================================

app.listen(PORT, () => {

    console.log(
        `Server running on http://localhost:${PORT}`
    );

});
