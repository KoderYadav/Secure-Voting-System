const express = require('express');
const router = express.Router();
const User = require('./../models/users');
const Candidate = require('./../models/candidates');
const { jwtAuthMiddleware, generateToken } = require('./../jwt');
       //check  for admin role
       const checkAdminrole = async(userId)=>{
        try{
           const userForRole = await User.findById(userId);
           if(userForRole.role==='admin'){
           return true;
           }
           else{
            return false;
           }
        } catch(err){
           return  false
        }

       }

router.post('/', jwtAuthMiddleware,async (req, res) => {
    
    if(! await checkAdminrole(req.userFromToken.id)) {
        return res.status(403).json("Acess only to Admin")
    }
    try {
     
        const candidateData = req.body;
        const newCandidate = new Candidate(candidateData);
             console.log("hi")
        
        
        const result = await newCandidate.save();
        console.log("Candidate data successfully saved");
        res.status(200).json({Candidate : result})
       

    }
    catch (err) {
        console.log("Candidate save failed");
        res.status(500).json({
            error: err.message
        });
    }

});

router.post('/vote/:id',jwtAuthMiddleware, async (req, res) => {
        const candidateId = req.params.id;
        const userId = req.userFromToken.id;
    try {
        const user = await User.findById(userId);
        const candidate = await Candidate.findById(candidateId);
        if(!candidate){
            return res.status(404).json({error:'candidate not found'});
        }
        if(!user){
             return res.status(404).json({error: 'user not found'});
        }
        if(user.role==='admin'){
             return res.status(403).json({error: "admin not allowed"});
        }
        if(user.isvoted){
             return res.status(400).json({error: 'You have already voted'})
        }
        candidate.votes.push({voterId:userId});
        candidate.votecount++;
        await candidate.save();// at this time mongoose see no votedAt done so take defaul value

       //update doucument voting status
       user.isvoted = true;
       await user.save();
       res.status(200).json("vote recorded successfully")
        
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: err.message });
    }
});

router.get('/result', jwtAuthMiddleware, async (req, res) => {
    try {
        const candidates = await Candidate.find().sort({votecount:-1})//desc
        //only name and party
        console.log(candidates);
        const voteRecord = candidates.map((data)=>{//here data is basically every object element of the candidates array
            return {
                name: data.name,
                party: data.party,
                voteCount: data.votecount
            }
        });
        res.status(200).json({Result: voteRecord,
            winner: voteRecord[0].party
        });
    } catch (err) {
        res.status(500).json({ err: err.message });
    }
});
router.get('/', jwtAuthMiddleware , async(req,res)=>{
        try{ 
        const candidates = await Candidate.find({},'name party age -_id');
         res.status(200).json(candidates);
        }
        catch(err){
            res.status(500).json({error:err.message})
        }
});


router.put('/:id',jwtAuthMiddleware, async (req, res) => {
    try {
       
        if(!checkAdminrole(req.userFromToken)){
            return res.status(403).json("Acess only to Admin");
        }
        const candidateId = req.params.id;
        const dataToUpdated  = req.body;
        const response = await Candidate.findByIdAndUpdate(candidateId,dataToUpdated,{//date directly updated in mongodb
           // new: true,older
            returnDocument: 'after',
            runValidators: true
        });
        if(!response){
            return res.status(404).json("candidate not found");
        }
        console.log("data updated");
        res.status(200).json(response);
        } catch (err) {
        console.log("Internal server error");
        res.status(500).json({ error: err.message });

    }
});
router.delete('/:id', jwtAuthMiddleware, async (req, res)=>{
    try{
        if(! checkAdminrole(req.userFromToken.id))
            return res.status(403).json({message: 'user does not have admin role'});
        const candidateId = req.params.id; // Extract the id from the URL parameter
         const response = await Candidate.findByIdAndDelete(candidateId);

        if (!response) {
            return res.status(404).json({ error: 'Candidate not found' });
        }

        console.log('candidate deleted');
        res.status(200).json(response);
    }catch(err){
        console.log(err);
        res.status(500).json({error: 'Internal Server Error'});
    }
});

module.exports = router;