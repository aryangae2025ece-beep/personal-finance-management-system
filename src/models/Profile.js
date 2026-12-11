import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema({
    _id: { type: String, default: 'single-user' },
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 50, default: 'Aryanga E' },
    currency: { type: String, enum: ['INR', 'USD', 'EUR', 'GBP'], default: 'INR' },
    budgets: {
        type: mongoose.Schema.Types.Mixed,
        default: () => ({
            Housing: 22000,
            Food: 10000,
            Transport: 5000,
            Entertainment: 4000,
            Health: 5000,
            Shopping: 6000,
        }),
    },
}, { timestamps: true });

export const Profile = mongoose.model('Profile', profileSchema);
