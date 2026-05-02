const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const userSchema = new mongoose.Schema({
    name: {
          type: String,
          requried: true
    },
    age:{
        type: Number,
        requried: true
    },
    email:{
        type: String,

    },
    mobile:{
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    adhaarNo:{
        type: Number,
        required: true,
        unique: true    

    },
    password:{
        type: String,
        required: true

    },
    role:{
        type: String,
        enum: ['voter','admin'],
        default: 'voter'
    },
    isvoted:{
        type:    Boolean,
        default : false
    }

});
userSchema.pre('save', async function(){
     const user = this;
     if(!user.isModified('password')) return;
     try{
        const saltrounds = 10;
        const hashedPassword = await bcrypt.hash(user.password, saltrounds);
        user.password = hashedPassword;
     }catch(err){
        throw err;
     }
});
const User = mongoose.model('User',userSchema);
module.exports = User;
