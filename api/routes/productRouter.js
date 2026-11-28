const express = require('express');   // imports express package so that we can use the its methods
const router = express.Router();      // creates a seperate router for its category-related APIs
const Category = require('../models/categoryModel');  // it imports categoryModel which we created in models folder 


// 1. Fetch all categories
router.get('/', async (req, res) => {
    try {
        const allCategories = await Category.find();

        if (allCategories.length === 0) {
            return res.json({
                message: "No categories found"
            });
        }

        res.send(allCategories);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

// 2. Fetch category by ID
router.get('/:id', async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.json(category);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

// 3. Create a new category
router.post('/', async (req, res) => {
    try {
        const { category_name, description } = req.body;

        const newCategory = await Category.create({
            category_name,
            description
        });

        res.status(201).json(newCategory);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

// 4. Update category by ID
router.put('/:id', async (req, res) => {
    try {
        const { category_name, description } = req.body;

        const updatedCategory = await Category.findByIdAndUpdate(
            req.params.id,
            {
                category_name,
                description
            },
            { new: true, runValidators: true }
        );

        if (!updatedCategory) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.json({
            message: "Category updated successfully",
            category: updatedCategory
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

// 5. Delete category by ID
router.delete('/:id', async (req, res) => {
    try {
        const deletedCategory = await Category.findByIdAndDelete(
            req.params.id
        );

        if (!deletedCategory) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.json({
            message: "Category deleted successfully",
            category: deletedCategory
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

module.exports = router;