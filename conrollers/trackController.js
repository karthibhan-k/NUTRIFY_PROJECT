const trackModel = require('../Models/trackSchema')

const myTrack = async(req,res)=>{
    let Id = req.params.id;
    try{
        let data = await trackModel.findOne({userId:Id});
        res.status(200).send(data);
    }
    catch(err){
        res.status(500).send({"message":"Internal server error"});
        console.log(err);
    }
}

const myTrackDate = async(req,res)=>{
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
}

const addFoodTrack = async (req, res) => {
    let userData = req.body;
    try {
        await trackModel.create(userData);
        return res.status(201).send({ "message": "Food item added to track" })
    }
    catch (error) {
        console.error("Adding food track failed:", error);
        return res.status(400).send({ message: error.message || "Invalid tracking data" });
    }
}

module.exports = {addFoodTrack,myTrack,myTrackDate};