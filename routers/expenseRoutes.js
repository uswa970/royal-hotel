
import express from 'express';

import {
    getExpenses,
    getAddExpense,
    createExpense,
    getExpenseDetails,
    getEditExpense,
    updateExpense,
    deleteExpense
} from '../controllers/expenseController.js';

const router = express.Router();

router.get('/', getExpenses);

router.get('/add', getAddExpense);
router.post('/add', createExpense);

router.get('/details/:id', getExpenseDetails);

router.get('/edit/:id', getEditExpense);
router.post('/edit/:id', updateExpense);

router.post('/delete/:id', deleteExpense);

export default router;
