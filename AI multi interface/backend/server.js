const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const app = express();
require("dotenv").config();
// Stop with a clear message if a required setting is missing from .env
require("./config/checkEnv")();
const generateRoutes = require("./routes/generateRoutes");
app.use(cors());
// Pasted code and generated designs can be larger than the default 100kb
app.use(express.json({ limit: "1mb" }));
app.use("/api",generateRoutes);
console.log("Mongo URI exists:", !!process.env.MONGO_URI);
connectDB();
const PORT = process.env.PORT || 3000;
app.listen(PORT , () =>{
    console.log(`Server is running on the port ${PORT}...`);
});
console.log("server.js was completed");