const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
// const router = require('./Routes/userRoutes');


const userRoutes = require('./Routes/userRoutes')
const foodRoutes = require('./Routes/foodRoutes')
const trackRoutes = require('./Routes/trackRoutes')

//creating server
const app = express()

//applyinh midddleware and security to all routes
app.use(express.json());
app.use(helmet());
app.use(cors());

//routes
app.use("/api/users",userRoutes);
app.use("/api/food",foodRoutes);
app.use("/api/track",trackRoutes);

module.exports = app;
