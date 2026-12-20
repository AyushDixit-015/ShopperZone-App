const express = require('express')
require('dotenv').config()
const app = express()
const port = process.env.PORT

const user = require('./routes/userRouter');
const auth = require('./routes/authRouter');
const product = require('./routes/productRouter');
const cart = require('./routes/cartRouter');
const order = require('./routes/orderRouter');
const paymentRouter = require('./routes/paymentRouter');

const mongoose = require('mongoose');
const mongodb = process.env.MONGODB_URI;

mongoose.connect(mongodb).then(() => console.log('Connected!'));

const cors = require("cors");
app.use(cors());

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Hello from the home page')
})

app.get('/about', (req, res) => {
    res.send('About Page')
})

app.get('/contact', (req, res) => {
    res.send('Contact Page')
})

app.use('/api/users', user);
app.use('/api/auth', auth);
app.use('/api/products', product);
app.use('/api/cart', cart);
app.use('/api/orders', order);
app.use('/api/payments', paymentRouter);

app.listen(port, () => {
    console.log(`server is running on port ${port}`);
})

