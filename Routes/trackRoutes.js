const express = require('express');
const router = express.Router()

const{addFoodTrack,myTrack,myTrackDate} = require('../conrollers/trackController')
const{middleware}=require('../Middlewares/AuthMiddleware')

router.post("/addfoodTrack",middleware,addFoodTrack)
router.get("/myTrack/:id",middleware,myTrack)
router.get("/mytrack/:id/:date",middleware,myTrackDate)
router.get("/myTrack/:id/:date",middleware,myTrackDate)

module.exports = router;