import 'dotenv/config';
import mongoose from 'mongoose';
import app from './src/app.js';
import { Profile } from './src/models/Profile.js';
import { Transaction } from './src/models/Transaction.js';
import { sampleTransactions } from './src/utils/sampleTransactions.js';

const port = Number(process.env.PORT || 5000);

if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required.');
}

await mongoose.connect(process.env.MONGODB_URI);
console.log('Connected to MongoDB.');
                                                                                                                                                                                                                                                            
if (!(await Profile.exists({ _id: 'single-user' }))) {
    await Profile.create({ _id: 'single-user' });
    await Transaction.insertMany(sampleTransactions());
    console.log('Initialized the single-user finance profile.');
}

const server = app.listen(port, '127.0.0.1', () => {
    console.log(`Finance API listening on http://localhost:${port}`);
});

const shutdown = async () => {
    server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
    });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
