const jwt = require('jsonwebtoken');

const middleware = (req,res,next)=>{
    let auth = req.headers.authorization;
    if(!auth)
    {
        return res.status(401).send({"message":"unauthorized user"})
    }
    else
    {
        let token=auth.split(" ")[1];
        if(!token)
        {
            return res.status(401).send({"message":"unauthorized user"})
        }
        else
        {
            jwt.verify(token,process.env.secret_Key,(err,success)=>
            {
                if(success)
                {
                    req.user = success;
                    next(); 
                }
                else
                {
                    return res.status(401).send({"message":"invalid token"})
                }
            })
        }
    }
}

const adminMiddleware = (req,res,next)=>
{
    if(req.user.role !== "admin"){
        return res.status(403).send({"message":"Only admin"})
    }
    else{
    next()
    }
}

module.exports = {middleware,adminMiddleware};