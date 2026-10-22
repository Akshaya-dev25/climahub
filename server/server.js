const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// CORS — allow frontend origin (set CLIENT_URL in production env)
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. curl, Postman, mobile apps)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: origin "${origin}" not allowed`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health / Info Route
app.get('/', (req, res) => {
  res.json({
    name: 'ClimaHub API',
    description: 'Centralized climate dataset platform for universities',
    version: '1.0.0',
    status: 'Running',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me (Protected)',
      },
      datasets: {
        list: 'GET /api/datasets?search=',
        upload: 'POST /api/datasets (Protected, Multipart)',
        getById: 'GET /api/datasets/:id',
        stats: 'GET /api/datasets/:id/stats',
        getComments: 'GET /api/datasets/:id/comments',
        addComment: 'POST /api/datasets/:id/comments (Protected)',
      },
    },
  });
});

// Mount Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/datasets', require('./routes/datasetRoutes'));

// Error handling middlewares
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[ClimaHub Server] running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`[ClimaHub API URL] http://localhost:${PORT}`);
});
