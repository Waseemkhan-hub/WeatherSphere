const sql = require("mssql/msnodesqlv8");

const config = {
    server: "localhost",
    port: 1433,
    driver: "ODBC Driver 18 for SQL Server",
    database: "WeatherAppDB",
    options: {
        trustedConnection: true,
        trustServerCertificate: true
    }
};

const poolPromise = sql.connect(config)
    .then(pool => {
        console.log("Connected to SQL Server");
        return pool;
    })
    .catch(error => {
        console.error("Database connection failed:", error);
    });

module.exports = {
    sql,
    poolPromise
};
