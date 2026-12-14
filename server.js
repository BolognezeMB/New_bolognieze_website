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
    windowMs: 5 * 60 * 1000,
    max: 250,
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

app.use((req, res, next) => {
    console.log(req.method, req.url, req.ip || req.socket.remoteAddress);
    next();
});

app.get('/css', (req, res) => {
    res.sendFile(path.join(ROOT, 'assets/websites/style.css'));
});
const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || Bun.env.ADMIN_PASSWORD || '').trim();

function requireAdmin(req, res, next) {
    const provided = (req.get('x-admin-password') || '').trim();

    /*console.log('[AUTH DEBUG]', {
        hasEnv: Boolean(ADMIN_PASSWORD),
        envLen: ADMIN_PASSWORD.length,
        hasHeader: Boolean(provided),
        headerLen: provided.length,
        match: provided === ADMIN_PASSWORD
    }); */

    if (!ADMIN_PASSWORD) {
        return res.status(500).json({ error: 'Brak ADMIN_PASSWORD w kontenerze' });
    }

    if (!provided || provided !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Złe hasło lub brak nagłówka x-admin-password' });
    }

    next();
}
app.post('/api/admin/verify', requireAdmin, (req, res) => {
    res.json({ ok: true });
});

/// BAZA
app.get('/api/db/categories', requireAdmin, async (req, res) => {
    try {
        const rows = await db`SHOW COLUMNS FROM posts LIKE 'site_name'`;
        const columnType = rows[0]?.Type || '';

        const match = columnType.match(/^enum\((.+)\)$/i);
        const values = match
            ? match[1]
                  .split(',')
                  .map((v) => v.trim().replace(/^'|'$/g, '').replace(/''/g, "'"))
            : [];

        res.json({ values });
    } catch (err) {
        console.error('Błąd pobierania kategorii:', err);
        res.status(500).json({ error: 'Nie udało się pobrać kategorii' });
    }
});

app.get('/api/db/:site', async (req, res) => {
    const site = String(req.params.site || '').trim().toUpperCase();
    if (!site) {
        return res.status(400).json({ error: 'Brak podstrony' });
    }

    if (site === 'ALL') {
        try {
            const rows = await db`
                SELECT *
                FROM posts
                ORDER BY id_post DESC
            `;

            if (rows.length === 0) {
                return res.status(404).json({ error: 'Podstrona nie istnieje lub brak wpisów' });
            }

            return res.json({ posts: rows });
        } catch (err) {
            console.error('Błąd pobierania wpisów:', err);
            return res.status(400).json({ error: 'Niepoprawna lub nieistniejąca podstrona' });
        }
    }

    try {
        const rows = await db`
            SELECT id_post, name, content, site_name, placement, created_at, updated_at
            FROM posts
            WHERE site_name = ${site}
            ORDER BY placement ASC, created_at DESC
        `;

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Podstrona nie istnieje lub brak wpisów' });
        }

        res.json({ posts: rows });
    } catch (err) {
        console.error('Błąd pobierania wpisów:', err);
        res.status(400).json({ error: 'Niepoprawna lub nieistniejąca podstrona' });
    }
});

function normalizePlacement(val) {
    if (val === '' || val === null || val === undefined) return null;
    const num = Number(val);
    if (!Number.isInteger(num) || num < 0) return NaN;
    return num;
}

app.post('/api/posts', requireAdmin, async (req, res) => {
    const { name, content, site_name, placement } = req.body;

    if (!name || !site_name) {
        return res.status(400).json({ error: 'Brakuje nazwy lub kategorii' });
    }

    const parsedPlacement = normalizePlacement(placement);
    if (Number.isNaN(parsedPlacement)) {
        return res.status(400).json({ error: 'Placement musi być liczbą całkowitą >= 0' });
    }

    try {
        await db`
            INSERT INTO posts (name, content, site_name, placement)
            VALUES (${name}, ${content ?? ''}, ${site_name}, ${parsedPlacement})
        `;
        res.status(201).json({ ok: true });
    } catch (err) {
        console.error('Błąd zapisu:', err);
        res.status(500).json({ error: 'Błąd bazy danych' });
    }
});
app.put('/api/posts/:id', requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Nieprawidłowe ID wpisu' });
    }

    const { name, content, site_name, placement } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'Brakuje nazwy wpisu' });
    }

    const parsedPlacement = normalizePlacement(placement);
    if (Number.isNaN(parsedPlacement)) {
        return res.status(400).json({ error: 'Placement musi być liczbą całkowitą >= 0' });
    }

    try {
        const result = await db`
            UPDATE posts
            SET name = ${name},
                content = ${content ?? ''},
                site_name = COALESCE(${site_name || null}, site_name),
                placement = ${parsedPlacement}
            WHERE id_post = ${id}
        `;

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Nie znaleziono wpisu' });
        }

        res.json({ ok: true });
    } catch (err) {
        console.error('Błąd aktualizacji:', err);
        res.status(500).json({ error: 'Błąd bazy danych' });
    }
});
app.delete('/api/posts/:id', requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: 'Nieprawidłowe ID wpisu' });
    }

    try {
        await db`DELETE FROM posts WHERE id_post = ${id}`;
        res.json({ ok: true });
    } catch (err) {
        console.error('Błąd usuwania wpisu:', err);
        res.status(500).json({ error: 'Błąd bazy danych' });
    }
});

//   PODSTRONY

app.get('/', (req, res) => {
    res.sendFile(path.join(ROOT, 'assets/websites/index.html'));
});

app.get('/:site', async (req, res, next) => {
    const site = String(req.params.site || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!site) {
        return res.sendFile(path.join(ROOT, 'assets/websites/index.html'));
    }
    res.sendFile(path.join(ROOT, `assets/websites/${site}.html`), (err) => {
        if (err) next(err);
    });
});

app.get('/admin/adminpanel', (req, res) => {
    res.sendFile(path.join(ROOT, 'assets/management/admin_panel.html'));
});
app.post('/api/admin/restart', (req, res, next) => {
    console.log("[ SERVER RESTARTING ]");
    const pass = req.header('x-admin-password');
    if (!pass || pass !== process.env.ADMIN_PASSWORD) {
        const err = new Error('Nieprawidłowe hasło administratora');
        err.status = 401;
        err.code = 'UNAUTHORIZED';
        return next(err);
    }

    res.json({ ok: true, message: 'Restartowanie serwera...' });
    setTimeout(() => {
        process.exit(0);
    }, 200);
});

//  TESTY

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

//  CAŁA RESZTA FUNKCJONALNOŚCI

app.use(express.static(ROOT));

app.use((err, req, res, next) => {
const statusCode =
        Number(err?.status || err?.statusCode) ||
        (err?.type === 'entity.parse.failed' ? 400 : 500);

    // code
    const errorCode =
        err?.code ||
        err?.errno ||
        err?.name ||
        'UNKNOWN_ERROR';

    // message
    const message =
        err?.message ||
        (typeof err === 'string' ? err : 'Nieznany błąd serwera');

    console.error(`[ERROR] status=${statusCode} code=${errorCode} msg="${message}"`, err);

    const params = new URLSearchParams({
        status: String(statusCode),
        code: String(errorCode),
        msg: String(message)
    });

    res.status(statusCode).redirect(`/assets/errors/error.html?${params.toString()}`);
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