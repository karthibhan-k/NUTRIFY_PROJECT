const mongoose= require('mongoose')
let foodSchema = mongoose.Schema({
    name:{
        type:String,
        required:[true, "Category is required"],
        enum:["Fruits", "Indian dishes","Grains"]
    },
    image:{
        type:String,
        required:[true,"Image is required"],
    },
    servingSize:{
        type:Number,
        required:[true, "Serving size is required"],
        default:"100"
    },
    servingUnit:{
        type:String,
        required:[true, "Serving units are required"],
        default:"g"
    },
    calories:{
        type:Number,
        required:[true, "Calories are required"]
    },
    protein:{
        type:Number,
        required:[true, "Protein is required"]
    },
    carbs:{
        type:Number,
        required:[true, "Carbs are required"]
    },
    fats:{
        type:Number,
        required:[true, "Fats are required"]
    },
    fiber:{
        type:Number,
        required:[true, "fiber is required"]
    },
    sugar:{
        type:Number,
        required:[true, "sugar is required"]
    },
    saturatedFat:{
        type:Number,
        required:[true, "Saturated fat is required"]
    },
    sodium:{
        type:Number,
        required:[true, "sodium is required"]
    },
    potassium:{
        type:Number,
        required:[true, "Potassium is required"]
    },
    vitaminC:{
        type:Number,
        required:[true, "Vitamin C is required"]
    },
    calcium:{
        type:Number,
        required:[true, "Calcium is required"]
    },
    iron:{
        type:Number,
        required:[true, "Iron is required"]
    },
    foodType:{
        type:String,
        required:[true, "Food type is required"],
        enum:["Vegetarian","Non-Vegetarian"]
    },

},{timestamps:true});

const food = mongoose.model("food", foodSchema);
module.exports = food;