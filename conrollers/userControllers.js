const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require('../Models/userSchema')

const Register = (req, res) => {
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
}

const Login = async (req, res) => {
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
}


module.exports = {Login,Register};
