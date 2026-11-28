const express = require('express')
require('dotenv').config()
const app = express()
const port = process.env.PORT

const courses = require('./routes/coursesRouter')
const category = require('./routes/categoryRouter')
const user = require('./routes/userRouter');
const auth = require('./routes/authRouter');

const mongoose = require('mongoose')
const mongodb = process.env.MONGODB_URI

mongoose.connect(mongodb).then(() => console.log('Connected!'))

app.use(express.json())

app.get('/', (req, res) => {
    res.send('Hello from the home page')
})

app.get('/about', (req, res) => {
    res.send('About Page')
})

app.get('/contact', (req, res) => {
    res.send('Contact Page')
})

app.use('/api/categories', category);
app.use('/api/users', user);
app.use('/api/auth', auth);
app.use('/', courses);

app.listen(port, () => {
    console.log(`server is running on port ${port}`)
})

