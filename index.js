//Importing modules
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require("./Models/userSchema");
const foodModel = require("./Models/foodSchema");
const trackModel = require("./Models/trackSchema");
require('dotenv').config();
const helmet = require("helmet");
const limiter = require('express-rate-limit');
const cors = require('cors');

//Create an Server
const app = express();
app.use(express.json());
app.use(helmet());
app.use(cors());

const rateLimit = limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"Please try after 5 minutes"
    
})
app.use("/login",rateLimit)
app.use("/register",rateLimit)

//midlleware
function middleware(req,res,next){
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

//Authmiddleware
function AuthMiddleware(req,res,next)
{
    if(req.user.role !== "admin"){
        return res.status(403).send({"message":"Only admin"})
    }
    next()
}

//Register Endpoints
app.post("/register", async (req, res) => {
    let user_cred = req.body;
    if (!user_cred || !user_cred.password) {
        return res.status(400).send({ message: "Password is required" });
    }

    try {
        bcrypt.hash(user_cred.password, 10, async (error, hp) => {
            if (error) {
                console.error("Password hashing failed:", error);
                return res.status(500).send({ message: "Internal server error" });
            }

            user_cred.password = hp;
            try {
                await userModel.create(user_cred);
                return res.status(201).send("User created");
            } catch (error) {
                console.error("User registration failed:", error);
                if (error.code === 11000) {
                    return res.status(409).send({ message: "Email already registered" });
                }
                return res.status(400).send({
                    message: error.message || "Invalid user data"
                });
            }
        })
    }
    catch (error) {
        console.error("Registration request failed:", error);
        return res.status(500).send({ message: "Internal server error" });
    }
})

// Login Endpoint
app.post("/login", async (req, res) => {
    let user_cred = req.body;
    try {
        let data = await userModel.findOne({ email: user_cred.email });
        if (data) {
            bcrypt.compare(user_cred.password, data.password, (error, success) => {
                if (error) {
                    return res.status(500).send(error);
                }
                if (success) {
                    jwt.sign({id:data._id,role:data.roles,email:data.email},process.env.secret_Key,(err,token)=>
                    {
                        if (err) {
                            console.error("Token generation failed:", err);
                            return res.status(500).send({ message: "Internal server error" });
                        }
                        res.send({
                            "message": "The login is successful",
                            "Token": token
                        });
                    });
                }
                else {
                    res.status(401).send({ message: "Invalid password" });
                }
            });
        }
        else {
            res.status(404).send({ message: "User not found" });
        }
    }
    catch (error) {
        res.status(500).send(error);
    }
});

//Food Endpoint
app.get("/foods", middleware,async (req, res) => {
    try {
        let data = await foodModel.find()
        return res.send(data);
    }
    catch (error) {
        console.error("Fetching foods failed:", error);
        return res.status(500).send({ message: "Internal server error" });
    }
})

const addnewfood=async(req,res)=>
{
    let userdata=req.body;
    try{
        let data= await foodModel.create(userdata);
        res.status(201).send({"message":"new dish added successfully"})

    }
    catch(err)
    {
        console.log(err)
    }
}

// track food by id
app.get("/myTrack/:id",middleware,async(req,res)=>{
    let Id = req.params.id;
    try{
        let data = await trackModel.findOne({userId:Id});
        res.status(200).send(data);
    }
    catch(err){
        res.status(500).send({"message":"Internal server error"});
        console.log(err);
    }
})

//Searching an product
app.get("/foods/:name", async (req, res) => {
    let userFood = req.params.name;
    try {
        let data = await foodModel.find({
            name: { $regex: userFood, $options: "i" }
        })
        if (data.length > 0) {
            res.status(201).send(data);
        } else {
            res.status(404).send("Data not found");
        }
    }
    catch (error) {
        res.status(500).send("Server failed to load");
    }
})

//user adding food data
app.post("/addfoodTrack", async (req, res) => {
    let userData = req.body;
    try {
        let data=await trackModel.create(userData);
        return res.status(201).send({ "message": "Food item added to track" ,data:data})
    }
    catch (error) {
        console.error("Adding food track failed:", error);
        return res.status(400).send({ message: error.message || "Invalid tracking data" });
    }
})

// Tracking Food I've Eaten on a Particular Date
app.get("/myTrack/:id/:date",async(req,res)=>{
    let id = req.params.id;
    let userdate = new Date(req.params.date);
    if (Number.isNaN(userdate.getTime())) {
        return res.status(400).send({ message: "Invalid date" });
    }
    let stringDate = userdate.getDate()+"/"+(userdate.getMonth()+1)+"/"+userdate.getFullYear();
    try{
        let data = await trackModel.find({userId:id,date:stringDate}).populate('userId').populate('foodId')
        return res.send(data);
    }catch(err){
        console.error("Fetching food track failed:", err);
        return res.status(500).send({"message":"Internal server error"});
    }
})

//users endpoint
app.get("/users",middleware,AuthMiddleware,async(req,res)=>{
    try{
        let data = await userModel.find()
        return res.status(200).send(data)
    }
    catch(err){
        console.error("Fetching users failed:", err);
        return res.status(500).send({"message":"Internal server error"})
    }
})

//Connect MongoDB
mongoose.connect(process.env.MONGO_URL)
    .then(() => {
        console.log("Connected to DB");
        const port = process.env.port || 3335;
        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    })
    .catch((error) => {
        console.error("Database connection failed:", error);
        process.exit(1);
    })





// const express = require('express');
// const mongoose = require('mongoose');
// const bcrypt = require('bcrypt');
// const jwt = require('jsonwebtoken');
// const userModel = require("./Schemas/userSchema")



// // creating a server
// const app = express()

// console.log(userModel);

// app.use(express.json())


// //register endpoint
// app.post('/register',(req,res)=>{
//     let userCred = req.body;
//     // userModel.create(userCred)
//     // .then(()=>
//     // {
//     //     res.send("user created successfuuly")
//     // })
//     // .catch((err)=>
//     // {
//     //     console.log(err)
//     // })
//     try{
//     // let data = await userModel.create(userCred)
//     bcrypt.hash(userCred.password,10, async(err,hpass)=>{
//         if(hpass){
//             userCred.password=hpass;
//             let user = await userModel.create(userCred)
//             res.status(201).send({"message":"User registered succesfully"})
//         }
//     })
//     }
//     catch(err){
//         console.log(err)
//     }
// })

// //connecting to database
// mongoose.connect("mongodb://localhost:27017/NUTRIFY")
// .then(()=>console.log("connected to database"))
// .catch((err)=> console.log)

// app.post("/login",async(req,res)=>{
//     let userCred = req.body;
//     try{
//         let data = await userModel.findOne({email:userCred.email})
//         if(!data)
//         {
//             res.send({"message":"User not found"})
//         }
//         else{
//             bcrypt.compare( userCred.password,data.password,(err,success)=>{
//                 if(success)
//                 {
//                     jwt.sign(userCred.email, "target@9907",(err,token)=>{
//                         if(token)
//                         {
//                             res.send({"message":"User login success","Token":token
//                             })
//                         }
//                     })
//                 }
//                 else
//                 {
//                     res.send({"message":"Incorrect Password"})
//                 }
//             })

//         }
//     }
//     catch(err)
//     {
//         console.log(err)
//     }
// })

// // Assigning a port
// app.listen(3333,()=>{
//     console.log("Server running on port 3333");
// })
