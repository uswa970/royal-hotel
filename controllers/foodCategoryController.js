
import mongoose from 'mongoose';
import FoodCategory from '../models/FoodCategory.js';

const BASE_URL = '/admin/food-categories';

// Check MongoDB ObjectId
const isValidId = (id) => {
    return typeof id === 'string' &&
        /^[a-fA-F0-9]{24}$/.test(id);
};

// INDEX
export const getAllCategories = async (req, res) => {
    try {
        const categories = await FoodCategory.find().sort({
            createdAt: -1
        });

        res.render('admin/foodCategories/index', {
            pageTitle: 'Food Categories',
            categories,
            success: req.query.success || '',
            error: req.query.error || ''
        });

    } catch (error) {
        console.error('Get Categories Error:', error);
        res.status(500).send('Unable to load food categories.');
    }
};

// ADD PAGE
export const getAddCategory = (req, res) => {
    res.render('admin/foodCategories/add', {
        pageTitle: 'Add Food Category',
        error: ''
    });
};

// CREATE CATEGORY
export const createCategory = async (req, res) => {
    try {
        const { categoryName, description, status } = req.body;

        if (!categoryName || !categoryName.trim()) {
            return res.status(400).render(
                'admin/foodCategories/add',
                {
                    pageTitle: 'Add Food Category',
                    error: 'Please enter a category name.'
                }
            );
        }

        const name = categoryName.trim();

        const existing = await FoodCategory.findOne({
            categoryName: {
                $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
                $options: 'i'
            }
        });

        if (existing) {
            return res.status(400).render(
                'admin/foodCategories/add',
                {
                    pageTitle: 'Add Food Category',
                    error: 'This category already exists.'
                }
            );
        }

        await FoodCategory.create({
            categoryName: name,
            description: description?.trim() || '',
            status: status === 'Inactive' ? 'Inactive' : 'Active'
        });

        return res.redirect(
            `${BASE_URL}?success=${encodeURIComponent('Category added successfully')}`
        );

    } catch (error) {
        console.error('Create Category Error:', error);

        return res.status(500).render(
            'admin/foodCategories/add',
            {
                pageTitle: 'Add Food Category',
                error: error.code === 11000
                    ? 'This category already exists.'
                    : 'Something went wrong.'
            }
        );
    }
};

// EDIT PAGE
export const getEditCategory = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.redirect(
                `${BASE_URL}?error=${encodeURIComponent('Invalid category ID')}`
            );
        }

        const category = await FoodCategory.findById(id);

        if (!category) {
            return res.redirect(
                `${BASE_URL}?error=${encodeURIComponent('Category not found')}`
            );
        }

        return res.render('admin/foodCategories/edit', {
            pageTitle: 'Edit Food Category',
            category,
            error: ''
        });

    } catch (error) {
        console.error('Get Edit Category Error:', error);

        return res.redirect(
            `${BASE_URL}?error=${encodeURIComponent('Unable to open category')}`
        );
    }
};

// UPDATE CATEGORY
export const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { categoryName, description, status } = req.body;

        if (!isValidId(id)) {
            return res.redirect(
                `${BASE_URL}?error=${encodeURIComponent('Invalid category ID')}`
            );
        }

        const category = await FoodCategory.findById(id);

        if (!category) {
            return res.redirect(
                `${BASE_URL}?error=${encodeURIComponent('Category not found')}`
            );
        }

        if (!categoryName || !categoryName.trim()) {
            return res.status(400).render(
                'admin/foodCategories/edit',
                {
                    pageTitle: 'Edit Food Category',
                    category,
                    error: 'Please enter a category name.'
                }
            );
        }

        const name = categoryName.trim();

        const duplicate = await FoodCategory.findOne({
            _id: { $ne: category._id },
            categoryName: {
                $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
                $options: 'i'
            }
        });

        if (duplicate) {
            return res.status(400).render(
                'admin/foodCategories/edit',
                {
                    pageTitle: 'Edit Food Category',
                    category,
                    error: 'Another category already uses this name.'
                }
            );
        }

        category.categoryName = name;
        category.description = description?.trim() || '';
        category.status = status === 'Inactive' ? 'Inactive' : 'Active';

        await category.save();

        return res.redirect(
            `${BASE_URL}?success=${encodeURIComponent('Category updated successfully')}`
        );

    } catch (error) {
        console.error('Update Category Error:', error);

        return res.redirect(
            `${BASE_URL}?error=${encodeURIComponent('Unable to update category')}`
        );
    }
};

// CATEGORY DETAILS
export const getCategoryDetails = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.redirect(
                `${BASE_URL}?error=${encodeURIComponent('Invalid category ID')}`
            );
        }

        const category = await FoodCategory.findById(id);

        if (!category) {
            return res.redirect(
                `${BASE_URL}?error=${encodeURIComponent('Category not found')}`
            );
        }

        return res.render('admin/foodCategories/detail', {
            pageTitle: 'Food Category Details',
            category
        });

    } catch (error) {
        console.error('Category Details Error:', error);

        return res.redirect(
            `${BASE_URL}?error=${encodeURIComponent('Unable to load details')}`
        );
    }
};

// DELETE CATEGORY
export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.redirect(
                `${BASE_URL}?error=${encodeURIComponent('Invalid category ID')}`
            );
        }

        const category = await FoodCategory.findByIdAndDelete(id);

        if (!category) {
            return res.redirect(
                `${BASE_URL}?error=${encodeURIComponent('Category not found')}`
            );
        }

        return res.redirect(
            `${BASE_URL}?success=${encodeURIComponent('Category deleted successfully')}`
        );

    } catch (error) {
        console.error('Delete Category Error:', error);

        return res.redirect(
            `${BASE_URL}?error=${encodeURIComponent('Unable to delete category')}`
        );
    }
};
