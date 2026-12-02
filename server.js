const path = require('path');
const express = require('express');
require('./db/database');

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false }));

// Admin first, so /admin always asks for the password before anything else.
app.use(require('./routes/admin'));
app.use('/api/inquiry', require('./routes/inquiry'));
app.use('/api/status', require('./routes/status'));

app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, 'public', '404.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Sea Spray Confections running on port ${PORT}`));
