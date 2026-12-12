
import express from 'express';

import {
    getAllCategories,
    getAddCategory,
    createCategory,
    getEditCategory,
    updateCategory,
    getCategoryDetails,
    deleteCategory
} from '../controllers/foodCategoryController.js';

const router = express.Router();

// CATEGORY LIST
router.get('/', getAllCategories);

// ADD CATEGORY
router.get('/add', getAddCategory);
router.post('/add', createCategory);

// EDIT CATEGORY
router.get('/:id/edit', getEditCategory);
router.post('/:id/edit', updateCategory);

// DELETE CATEGORY
router.post('/:id/delete', deleteCategory);

// CATEGORY DETAILS
router.get('/:id', getCategoryDetails);

export default router;
