import { Router } from 'express';
import { Profile } from '../models/Profile.js';
import { Transaction } from '../models/Transaction.js';
import { sampleTransactions } from '../utils/sampleTransactions.js';

export const financeRouter = Router();

function isValidDate(value) {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

async function loadProfile(response) {
    const profile = await Profile.findById('single-user');
    if (!profile) {
        response.status(503).json({ message: 'The finance profile has not been initialized. Restart the backend.' });
        return null;
    }
    return profile;
}

function formatTransaction({ _id, id, description, category, amount, type, date }) {
    return {
        id: (_id || id).toString(),
        description,
        category,
        amount,
        type,
        date,
    };
}

financeRouter.get('/', async (_request, response, next) => {
    try {
        const profile = await loadProfile(response);
        if (!profile) return;
        const transactions = await Transaction.find().sort({ date: -1, createdAt: -1 }).lean();
        return response.json({
            transactions: transactions.map(formatTransaction),
            budgets: profile.budgets,
            preferences: { name: profile.name, currency: profile.currency },
        });
    } catch (error) {
        return next(error);
    }
});

financeRouter.post('/transactions', async (request, response, next) => {
    try {
        const { description, category, amount, type, date } = request.body || {};
        if (
            typeof description !== 'string' || !description.trim() || description.trim().length > 70 ||
            typeof category !== 'string' || !category.trim() || category.trim().length > 50 ||
            !Number.isFinite(amount) || amount <= 0 || amount > 1000000000 ||
            !['income', 'expense'].includes(type) ||
            typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            !isValidDate(date)
        ) {
            return response.status(400).json({ message: 'Transaction details are invalid.' });
        }

        const transaction = await Transaction.create({
            description: description.trim(),
            category: category.trim(),
            amount,
            type,
            date,
        });
        return response.status(201).json(formatTransaction(transaction));
    } catch (error) {
        return next(error);
    }
});

financeRouter.delete('/transactions/:id', async (request, response, next) => {
    try {
        const result = await Transaction.deleteOne({ _id: request.params.id });
        if (!result.deletedCount) {
            return response.status(404).json({ message: 'Transaction not found.' });
        }
        return response.status(204).end();
    } catch (error) {
        if (error.name === 'CastError') {
            return response.status(404).json({ message: 'Transaction not found.' });
        }
        return next(error);
    }
});

financeRouter.put('/budgets', async (request, response, next) => {
    try {
        const profile = await loadProfile(response);
        if (!profile) return;
        const { budgets } = request.body || {};
        if (!budgets || typeof budgets !== 'object' || Array.isArray(budgets)) {
            return response.status(400).json({ message: 'Budgets must be an object of category limits.' });
        }
        const entries = Object.entries(budgets);
        if (entries.length > 100 || entries.some(([category, amount]) => (
            !category.trim() || category.length > 50 ||
            !Number.isFinite(amount) || amount < 0 || amount > 1000000000
        ))) {
            return response.status(400).json({ message: 'One or more budget limits are invalid.' });
        }

        profile.budgets = Object.fromEntries(entries);
        await profile.save();
        return response.json({ budgets: profile.budgets });
    } catch (error) {
        return next(error);
    }
});

financeRouter.patch('/preferences', async (request, response, next) => {
    try {
        const profile = await loadProfile(response);
        if (!profile) return;
        const { name, currency } = request.body || {};
        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim() || name.trim().length > 50) {
                return response.status(400).json({ message: 'Name must be between 1 and 50 characters.' });
            }
            profile.name = name.trim();
        }
        if (currency !== undefined) {
            if (!['INR', 'USD', 'EUR', 'GBP'].includes(currency)) {
                return response.status(400).json({ message: 'Currency is not supported.' });
            }
            profile.currency = currency;
        }
        await profile.save();
        return response.json({ preferences: { name: profile.name, currency: profile.currency } });
    } catch (error) {
        return next(error);
    }
});

financeRouter.delete('/reset', async (_request, response, next) => {
    try {
        const profile = await loadProfile(response);
        if (!profile) return;
        await Transaction.deleteMany({});
        const transactions = await Transaction.insertMany(sampleTransactions());
        profile.budgets = {
            Housing: 22000,
            Food: 10000,
            Transport: 5000,
            Entertainment: 4000,
            Health: 5000,
            Shopping: 6000,
        };
        profile.currency = 'INR';
        await profile.save();
        return response.json({
            transactions: transactions.map(formatTransaction),
            budgets: profile.budgets,
            preferences: { name: profile.name, currency: profile.currency },
        });
    } catch (error) {
        return next(error);
    }
});
