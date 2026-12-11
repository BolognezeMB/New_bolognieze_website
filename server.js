const express = require('express');
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { SQL } = require('bun');
const rateLimit = require('express-rate-limit');

const app = express();
const ROOT = __dirname;

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
});

const {
    DB_HOST = 'host.docker.internal',
    DB_PORT = '3306',
    DB_USER,
    DB_PASSWORD,
    DATABASE,
} = process.env;

const dbName = DATABASE || 'bologneze_www';
const db = new SQL(
    `mysql://${encodeURIComponent(DB_USER)}:${encodeURIComponent(DB_PASSWORD)}@${DB_HOST}:${DB_PORT}/${dbName}`
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(limiter);
app.disable('x-powered-by');

app.get('/', (req, res) => {
    res.sendFile(path.join(ROOT, 'assets/websites/index.html'));
});
app.get('/api/db/main', async (req, res) => {
    try {
        const rows = await db`
            SELECT id_post, name, content, created_at
            FROM main
            ORDER BY content DESC;
        `;
        res.json({ posts: rows });
    } catch (err) {
        console.error('Błąd pobierania wpisów:', err);
        res.status(500).json({ error: 'Nie udało się pobrać wpisów' });
    }
});

app.get('/about', (req, res) => {
    res.sendFile(path.join(ROOT, 'assets/websites/about.html'));
});

app.get('/hardware', (req, res) => {
    res.sendFile(path.join(ROOT, 'assets/websites/hardware.html'));
});

app.get('/css', (req, res) => {
    res.sendFile(path.join(ROOT, 'assets/websites/style.css'));
});

app.get('/api/status', (req, res) => {
    res.json({ ok: true });
});

app.get('/api/db/test', async (req, res) => {
    try {
        const rows = await db`SELECT name FROM test`;
        const names = rows.map((row) => row.name);
        console.log('Names:', names);
        res.json({ names });
    } catch (err) {
        console.error('Błąd zapytania do bazy:', err);
        res.status(500).json({ error: 'Błąd połączenia z bazą' });
    }
});

app.get('/dupaaa', (req, res) => {
    res.send('DUPSZTAL');
});

app.use(express.static(ROOT));

app.use((req, res) => {
    res.status(404).sendFile(path.join(ROOT, 'assets/errors/404.html'));
});

const sslOptions = {
    key: fs.readFileSync(path.join(ROOT, 'ssl/key.pem')),
    cert: fs.readFileSync(path.join(ROOT, 'ssl/cert.pem')),
};

http.createServer(app).listen(80, '0.0.0.0', () => {
    console.log('HTTP:  http://0.0.0.0:80');
});

https.createServer(sslOptions, app).listen(443, '0.0.0.0', () => {
    console.log('HTTPS: https://0.0.0.0:443');
});