
const express = require('express')
const router = express.Router()

const Course = require('../models/courseModel')

// Fetch all Courses
router.get('/api/courses', async (req, res) => {
    try{
        const allCourses = await Course.find()
        if(allCourses.length === 0){
        return res.json({message: "No courses found"})
    }
    res.send(allCourses)
    }catch(err){
        return res.status(404).json({message:"Error: "+err})
    }
})

// router.get('/api/courses/:id', (req, res) => {
//     const id = parseInt(req.params.id, 10)
//     const course = courses.find((c) => c.id === id)
//     if (!course) {
//         return res.status(404).send("Course not found")
//     }
//     res.send(course)
// })

// insert new Course
router.post("/api/courses", async (req,res) =>{
    const course_name = req.body.course_name
    const about = req.body.about
    try{
        const newCourse = await Course.create({
        course_name: course_name,
        about: about
    })
    res.send(newCourse)
    }catch(err){
        res.json({message: err.message})
    }
})

// Fetch one particular course
router.get('/api/courses/:id', async (req, res) => {
    const course = await Course.findById(req.params.id)
    if (!course) {
        return res.json({ message: "No courses found" })
    }
    res.send(course)
})

// Delete one particular course
router.delete('/api/courses/:id', async (req, res) => {
    try{
    const id = req.params.id
    course = await Course.findByIdAndDelete(id)
    if(!course){
        return res.status(404).json({message:"Course not found"})
    }
    res.send(course)
    }catch(err){
        return res.json({message:"Error: "+err})
    }
})

// update one particular course
router.put('/api/courses/:id', async (req, res) => {
    try{
    const id = req.params.id
    const {course_name, about} =req.body;
    course = await Course.findByIdAndUpdate(id, {course_name, about}, {new: true, runValidators: true})
    if(!course){
        return res.status(404).json({message:"Course not found"})
    }
    return res.status(200).json(course)
    }catch(err){
        return res.json({message:"Error: "+err})
    }
})

module.exports = router

