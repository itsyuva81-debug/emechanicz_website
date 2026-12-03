require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');

const app = express();

// VARIABLES
const PORT = process.env.PORT || 8080;

const { checkDbConnection } = require('./config/mongodb');
const { checkSupabaseDbConnection } = require('./config/supabase');

// ROUTES
const WebsiteRoute = require('./routes/webSiteRoute');
const AdminRoute = require('./routes/adminRoute');

const ImageRoute = require('./routes/imageRoute');
const ProductRoute = require('./routes/productRoute');
const FixtureRoute = require('./routes/fixtureRoute');
const EmailRoute = require('./routes/emailRoute');

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());


// WEBSITE ROUTE
app.use('/', WebsiteRoute);

// ADMIN 
app.use('/admin', AdminRoute);

// ( API ) ROUTES
app.use('/api', ImageRoute)
app.use('/api', FixtureRoute);
app.use('/api', ProductRoute);
app.use('/api', EmailRoute);

app.listen(PORT, () => {
    console.log(`SERVER RUNNING ON\n[🟢] http://localhost:${PORT}`);
    checkDbConnection()
    checkSupabaseDbConnection()
});