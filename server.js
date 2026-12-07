const express = require('express');
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const app = express();
const ROOT = path.join(__dirname, '/');

const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minut
    max: 200, // max 200 zapytań z jednego IP w tym oknie
    standardHeaders: true,
    legacyHeaders: false,
});

// 1. Web browser requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//app.use(helmet()); // security I guess
app.use(limiter);
app.disable('x-powered-by');

// 2. API
app.get('/', (req, res) => {
    res.sendFile(path.join(ROOT, 'assets/websites/index.html'))
})

app.get('/about', (req, res) => {
    res.sendFile(path.join(ROOT, 'assets/websites/about.html'))
})

app.get('/hardware', (req, res) => {
    res.sendFile(path.join(ROOT, 'assets/websites/hardware.html'))
})

app.get('/css', (req, res) => {
    res.sendFile(path.join(ROOT, 'assets/websites/style.css'))
})


app.get('/api/status', (req, res) => {
    res.json({ ok: true });
});

app.get('/dupaaa', (req, res) => {
    res.send("DUPSZTAL")
})


// 3. Static files
app.use(express.static(ROOT));

// 4. Errors
app.use((req, res) => {
    res.status(404).sendFile(path.join(ROOT, 'assets/errors/404.html'));
});

const domain = process.env.DOMAIN

const sslOptions = {
    key: fs.readFileSync(path.join(__dirname, `/etc/letsencrypt/live/${domain}/privkey.pem`)),
    cert: fs.readFileSync(path.join(__dirname, `/etc/letsencrypt/live/${domain}/fullchain.pem`)),
};

http.createServer(app).listen(80, '0.0.0.0', () => {
    console.log('HTTP:  http://0.0.0.0:80');
});

https.createServer(sslOptions, app).listen(443, '0.0.0.0', () => {
    console.log('HTTPS: https://0.0.0.0:443');
});