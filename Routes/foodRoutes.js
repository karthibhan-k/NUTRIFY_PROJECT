const express = require('express')
const router = express.Router()

const {Food,Search,AddNewFood}= require('../conrollers/foodControllers')
const { middleware, adminMiddleware } = require('../Middlewares/AuthMiddleware')

router.get("/foods",Food)
router.get("/foods/:name",Search)
router.get("/search/:name",Search)
router.post("/addNewfood",middleware,adminMiddleware,AddNewFood)
router.put("/addNewfood",middleware,adminMiddleware,AddNewFood)

module.exports = router