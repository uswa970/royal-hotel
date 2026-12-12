
import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
    expenseId: {
        type: String,
        unique: true,
        trim: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true,
        enum: [
            'Salary',
            'Food & Beverage',
            'Utilities',
            'Maintenance',
            'Cleaning',
            'Furniture',
            'Equipment',
            'Marketing',
            'Transport',
            'Other'
        ]
    },

    amount: {
        type: Number,
        required: true,
        min: 0
    },

    paymentMethod: {
        type: String,
        required: true,
        enum: ['Cash', 'Bank Transfer', 'Credit Card', 'Debit Card', 'Online']
    },

    expenseDate: {
        type: Date,
        required: true
    },

    paidTo: {
        type: String,
        trim: true,
        default: ''
    },

    reference: {
        type: String,
        trim: true,
        default: ''
    },

    description: {
        type: String,
        trim: true,
        default: ''
    },

    status: {
        type: String,
        enum: ['Paid', 'Pending', 'Cancelled'],
        default: 'Paid'
    }

}, {
    timestamps: true
});

expenseSchema.pre('validate', function () {
    if (!this.expenseId) {
        this.expenseId = `EXP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    }
});

const Expense = mongoose.model('Expense', expenseSchema);

export default Expense;
