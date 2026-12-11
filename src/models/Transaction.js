import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
    description: { type: String, required: true, trim: true, maxlength: 70 },
    category: { type: String, required: true, trim: true, maxlength: 50 },
    amount: { type: Number, required: true, min: 0.01, max: 1000000000 },
    type: { type: String, required: true, enum: ['income', 'expense'] },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
}, { timestamps: true, collection: 'single_user_transactions' });

export const Transaction = mongoose.model('Transaction', transactionSchema);
