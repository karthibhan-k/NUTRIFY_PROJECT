const foodModel = require('../Models/foodSchema')

const Food = async (req, res) => {
    try {
        let data = await foodModel.find()
        return res.send(data);
    }
    catch (error) {
        console.error("Fetching foods failed:", error);
        return res.status(500).send({ message: "Internal server error" });
    }
}

const Search = async (req, res) => {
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
}

let AddNewFood = async(req,res)=>
{
    let userdata=req.body;
    try{
        let data= await foodModel.create(userdata);
        res.status(201).send({"message":"new dish added successfully"})

    }
    catch(err)
    {
        console.error("Adding food failed:", err);
        return res.status(400).send({ message: err.message || "Invalid food data" });
    }
} 

module.exports = {Food,Search, AddNewFood}