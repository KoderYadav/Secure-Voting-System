const mongoose = require('mongoose');
const mongoURL = process.env.DB_LOCALURL;
mongoose.connect(mongoURL);
const db = mongoose.connection;

db.on('connected',()=>{
    console.log("connected to mongoDB server");
});
db.on('error',function(err){
    console.log("error in connection",err);
});
db.on('disconnected',()=>{
    console.log('connection disconnected between mongoDB server and NODEjs');
});
module.exports = db;