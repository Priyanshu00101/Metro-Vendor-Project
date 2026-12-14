require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const pool = require('./db/pool');

const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const civilRoutes = require('./routes/civil');
const electricalRoutes = require('./routes/electrical');
const architectureRoutes = require('./routes/architecture');

const app = express();

async function validateDatabaseConnection() {
  try {
    const connection = await pool.getConnection();
    connection.release();
    console.log('Database connection OK');
  } catch (error) {
    console.error('Database connection failed. Check MySQL is running and your .env values are correct.');
    console.error('Error:', error.message);
    console.error('Expected: DB_HOST=127.0.0.1, DB_USER=root, DB_PASSWORD=<your local MySQL password, often blank for XAMPP>, DB_NAME=vendorsdmrc');
    process.exit(1);
  }
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-only-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 4 } // 4 hours
}));

app.get('/', (req, res) => res.redirect('/register'));

app.use('/', authRoutes);
app.use('/', dashboardRoutes);
app.use('/', civilRoutes);
app.use('/', electricalRoutes);
app.use('/', architectureRoutes);

// Basic error handler (e.g. Multer file-type/size errors)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Something went wrong: ' + err.message);
});

const PORT = process.env.PORT || 3000;

validateDatabaseConnection().then(() => {
  app.listen(PORT, () => {
    console.log(`Vendor Registration System running at http://localhost:${PORT}`);
  });
});
