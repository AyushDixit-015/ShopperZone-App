const express = require('express');
require('dotenv').config();
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3500;

const user = require('./routes/userRouter');
const auth = require('./routes/authRouter');
const product = require('./routes/productRouter');
const cart = require('./routes/cartRouter');
const order = require('./routes/orderRouter');
const paymentRouter = require('./routes/paymentRouter');

const mongodb = process.env.MONGODB_URI;

let connectionPromise = null;
const connectDB = async () => {
  if (!mongodb) {
    throw new Error('MONGODB_URI is not configured');
  }
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!connectionPromise) {
    mongoose.set('bufferCommands', false);
    connectionPromise = mongoose
      .connect(mongodb, {
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 10,
      })
      .then((conn) => {
        console.log('Connected to MongoDB!');
        return conn;
      })
      .catch((err) => {
        connectionPromise = null;
        throw err;
      });
  }
  return connectionPromise;
};

const corsOptions = {
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

app.use(express.json());

app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    res.status(503).json({
      message: 'Database connection failed',
      error: err.message,
    });
  }
});

app.get('/', (req, res) => {
  res.send('Hello from the home page');
});

app.get('/about', (req, res) => {
  res.send('About Page');
});

app.get('/contact', (req, res) => {
  res.send('Contact Page');
});

app.use('/api/users', user);
app.use('/api/auth', auth);
app.use('/api/products', product);
app.use('/api/cart', cart);
app.use('/api/orders', order);
app.use('/api/payments', paymentRouter);

if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      app.listen(port, () => {
        console.log(`server is running on port ${port}`);
      });
    })
    .catch((err) => {
      console.error('Startup MongoDB error:', err.message);
      app.listen(port, () => {
        console.log(`server is running on port ${port} (DB disconnected)`);
      });
    });
}

module.exports = app;
