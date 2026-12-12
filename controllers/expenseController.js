
import mongoose from 'mongoose';
import Expense from '../models/Expense.js';

const escapeRegex = (value = '') => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// ===============================
// EXPENSE INDEX
// ===============================
export const getExpenses = async (req, res) => {
    try {
        const search = (req.query.search || '').trim();

        const filter = {};

        if (search) {
            const regex = new RegExp(escapeRegex(search), 'i');

            filter.$or = [
                { expenseId: regex },
                { title: regex },
                { category: regex },
                { paidTo: regex },
                { paymentMethod: regex },
                { status: regex }
            ];
        }

        const expenses = await Expense.find(filter).sort({ expenseDate: -1 });

        const allExpenses = await Expense.find();

        const totalExpenses = allExpenses.length;

        const paidExpenses = allExpenses.filter(
            expense => expense.status === 'Paid'
        ).length;

        const pendingExpenses = allExpenses.filter(
            expense => expense.status === 'Pending'
        ).length;

        const cancelledExpenses = allExpenses.filter(
            expense => expense.status === 'Cancelled'
        ).length;

        const totalAmount = allExpenses
            .filter(expense => expense.status !== 'Cancelled')
            .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);

        const paidAmount = allExpenses
            .filter(expense => expense.status === 'Paid')
            .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);

        res.render('admin/expenses/index', {
            expenses,
            search,
            totalExpenses,
            paidExpenses,
            pendingExpenses,
            cancelledExpenses,
            totalAmount,
            paidAmount
        });

    } catch (error) {
        console.error('Get Expenses Error:', error);
        res.status(500).send('Unable to load expenses.');
    }
};

// ===============================
// ADD EXPENSE PAGE
// ===============================
export const getAddExpense = (req, res) => {
    res.render('admin/expenses/add');
};

// ===============================
// CREATE EXPENSE
// ===============================
export const createExpense = async (req, res) => {
    try {
        const {
            title,
            category,
            amount,
            paymentMethod,
            expenseDate,
            paidTo,
            reference,
            description,
            status
        } = req.body;

        if (
            !title?.trim() ||
            !category ||
            amount === undefined ||
            amount === '' ||
            !paymentMethod ||
            !expenseDate
        ) {
            return res.status(400).send('Please fill all required fields.');
        }

        const numericAmount = Number(amount);

        if (!Number.isFinite(numericAmount) || numericAmount < 0) {
            return res.status(400).send('Please enter a valid expense amount.');
        }

        const expense = new Expense({
            title,
            category,
            amount: numericAmount,
            paymentMethod,
            expenseDate,
            paidTo,
            reference,
            description,
            status: status || 'Paid'
        });

        await expense.save();

        res.redirect('/admin/expenses');

    } catch (error) {
        console.error('Create Expense Error:', error);
        res.status(500).send('Unable to create expense.');
    }
};

// ===============================
// EXPENSE DETAILS
// ===============================
export const getExpenseDetails = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send('Invalid expense ID.');
        }

        const expense = await Expense.findById(req.params.id);

        if (!expense) {
            return res.status(404).send('Expense not found.');
        }

        res.render('admin/expenses/detail', { expense });

    } catch (error) {
        console.error('Expense Details Error:', error);
        res.status(500).send('Unable to load expense details.');
    }
};

// ===============================
// EDIT EXPENSE PAGE
// ===============================
export const getEditExpense = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send('Invalid expense ID.');
        }

        const expense = await Expense.findById(req.params.id);

        if (!expense) {
            return res.status(404).send('Expense not found.');
        }

        res.render('admin/expenses/edit', { expense });

    } catch (error) {
        console.error('Edit Expense Page Error:', error);
        res.status(500).send('Unable to open edit expense page.');
    }
};

// ===============================
// UPDATE EXPENSE
// ===============================
export const updateExpense = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send('Invalid expense ID.');
        }

        const {
            title,
            category,
            amount,
            paymentMethod,
            expenseDate,
            paidTo,
            reference,
            description,
            status
        } = req.body;

        const numericAmount = Number(amount);

        if (
            !title?.trim() ||
            !category ||
            amount === '' ||
            !Number.isFinite(numericAmount) ||
            numericAmount < 0 ||
            !paymentMethod ||
            !expenseDate
        ) {
            return res.status(400).send('Please enter valid expense information.');
        }

        const expense = await Expense.findByIdAndUpdate(
            req.params.id,
            {
                title,
                category,
                amount: numericAmount,
                paymentMethod,
                expenseDate,
                paidTo,
                reference,
                description,
                status
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!expense) {
            return res.status(404).send('Expense not found.');
        }

        res.redirect('/admin/expenses');

    } catch (error) {
        console.error('Update Expense Error:', error);
        res.status(500).send('Unable to update expense.');
    }
};

// ===============================
// DELETE EXPENSE
// ===============================
export const deleteExpense = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send('Invalid expense ID.');
        }

        const expense = await Expense.findByIdAndDelete(req.params.id);

        if (!expense) {
            return res.status(404).send('Expense not found.');
        }

        res.redirect('/admin/expenses');

    } catch (error) {
        console.error('Delete Expense Error:', error);
        res.status(500).send('Unable to delete expense.');
    }
};
