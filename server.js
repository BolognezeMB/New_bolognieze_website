const express = require('express');
const path = require('path');

const app = express();
const ROOT = path.join(__dirname, '/');

// 1. Web browser requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. API
app.get('/', (req, res) => {
    res.sendFile(path.join(ROOT, 'assets/websites/index.html'))
})

app.get('/aboutWebsite', (req, res) => {
    res.sendFile(path.join(ROOT, 'assets/websites/aboutW.html'))
})

app.get('/api/status', (req, res) => {
    res.json({ ok: true });
});


// 3. Static files
app.use(express.static(ROOT));

// 4. Errors
app.use((req, res) => {
    res.status(404).sendFile(path.join(ROOT, 'assets/errors/404.html'));
});

app.listen(3000, () => console.log('http://localhost:3000'));