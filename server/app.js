const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const cors = require('cors');
const router = require('./routes');

const app = express();
app.use(cors());
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Set EJS as the view engine
app.set('view engine', 'ejs');
// Define the directory where your view files (e.g., .ejs files) are located
app.set('views', path.join(__dirname, 'views'));
// Set entry route
app.use('/', router);
// Optionally, set static routes
app.use("/data", express.static(path.join(__dirname, 'data')));

module.exports = app;
