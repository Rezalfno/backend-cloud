require('dotenv').config();
const express = require('express');
const cors = require('cors');

const dataRoutes = require('./routes/data.routes');
const authRoutes = require("./routes/auth.routes");
const alarmRoutes = require('./routes/alarm.routes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/data', dataRoutes);
app.use("/api/auth", authRoutes);
app.use('/api/alarm', alarmRoutes);

module.exports = app;
