require('dotenv').config();
const express = require('express');
const app = express();
const db = require('./db');
const bodyParser = require('body-parser');
const PORT = process.env.PORT || 3000;
app.use(bodyParser.json())
const userRoutes = require('./routes/userRoutes');
const candidateRoutes = require('./routes/candidateRoutes');
app.use('/user', userRoutes);
app.use('/candidate',candidateRoutes);
app.listen(PORT,()=>{
    console.log("sever running at", PORT);
})