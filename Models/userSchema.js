const mongoose = require('mongoose')
let userSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        minlength: [3, "Atleast 3 char needed in name"]
    },
    age: {
        type: Number,
        required: [true, "Age is required"]

    },
    email: {
        type: String,
        unique: [true, "Email already registered"],
        required: [true, "Please enter email"]
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        
    },
    height: {
        type: Number,
        required: [true, "Enter your height"],
    },
    weight: {
        type: Number,
        required: [true, "Enter your weight"],
    },
    roles: {
        type: String,
        required: [true, "Role Field is mandatory"],
        enum: ["user", "admin"]
    }
}, { timestamps: true });

let userModel = mongoose.model("Users", userSchema);

module.exports = userModel;
