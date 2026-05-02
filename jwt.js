const jwt = require('jsonwebtoken');
const jwtAuthMiddleware =  (req,res,next)=>{ 
       const authHeader = req.headers.authorization;
       if(!authHeader) {
        return res.status(401).json({error: 'Token not found'});
       }

       const tokenParts = authHeader.split(' ');
       if(tokenParts.length!=2 || tokenParts[0]!=='Bearer'){
        return res.status(401).json({error: 'Invalid Token Format'});
       }

       const token = tokenParts[1];
       try{
        const decoded =  jwt.verify(token, process.env.JWT_SECRET);//  gtoken enerate krte waqt jwt sign karta hai ,fir verfy ke waqt secret key se header our payload ke according rsign recalculate krte hai aur dejhte hai vo attached incoming token signature se match hua ya nhi
        req.userFromToken = decoded;// taki baad mein user ki information ho  site ke pass taki baaki route pe use kr ske , jasie open file m
          next();
       }
       catch(err){
          res.status(401).json({error: err.message});
       }


}
const generateToken = (userData)=>{

    return jwt.sign(userData,process.env.JWT_SECRET,{expiresIn: 30000});
}
module.exports = {jwtAuthMiddleware, generateToken}//object exported its like its like{jwtAuthMiddleware: jwtAuthMiddleware} left side is namsin