const express = require('express');
const router = express.Router();
const User = require('./../models/users');
const bcrypt = require('bcrypt');
const { jwtAuthMiddleware, generateToken } = require('./../jwt');

router.post('/signup', async (req, res) => {
    try {
        const data = req.body;
        console.log(data)
        const newUser = new User(data);
        const result = await newUser.save();
        console.log("Voter data is successfully saved");

        const payload = {
            id: result.id
        }
        console.log(payload);
        const token = generateToken(payload);
        res.status(201).json({ result: result, token: token });

    }
    catch (err) {
        console.log("person failed");
        res.status(500).json({
            error: err.message
        });
    }

});

router.post('/login', async (req, res) => {
    try {
        const {adhaarNo, password } = req.body;
        const userFound = await User.findOne({ adhaarNo: adhaarNo });

        if (!userFound || !(await bcrypt.compare(password, userFound.password))) {
            return res.status(401).json({ error: 'Invalid username or passowrd' });
        }
        const payload = {
            id: userFound.id
        }
        const token = generateToken(payload);
        res.json({ token: token });
    } catch (err) {
        console.log(err);
        res.status(401).json({ error: err });
    }
});

router.get('/profile', jwtAuthMiddleware, async (req, res) => {
    try {
        const userdata = req.userFromToken;
         console.log(userdata)
        console.log("decode palod user data", userdata);
        const userId = userdata.id
        const showUser = await User.findById(userId);
        console.log(showUser)
        res.status(200).json({ userprofile: showUser })
    } catch (err) {
        res.status(500).json({ err: err });
    }
});

router.put('/profile/password',jwtAuthMiddleware, async (req, res) => {
    try {
        const userId = req.userFromToken.id;
        const {currentPassword, newPassword}= req.body
        const resultidUser = await User.findById(userId);
        console.log(resultidUser)
        //If passowrd doest match
        if(!await bcrypt.compare(currentPassword,resultidUser.password)){
           return res.status(401).json("cureent is wrong");
        }
        //update password
        resultidUser.password = newPassword;
        await resultidUser.save();
        console.log("data updated");
        res.status(200).json("password changed");
        } catch (err) {
        console.log("Internal server error");
        res.status(500).json({ error: err.message });

    }
});
module.exports = router;