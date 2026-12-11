function dateFromToday(offset) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date.toISOString().slice(0, 10);
}

export function sampleTransactions() {
    return [
        { description: 'Monthly salary', category: 'Salary', amount: 72000, type: 'income', date: dateFromToday(-1) },
        { description: 'Apartment rent', category: 'Housing', amount: 18000, type: 'expense', date: dateFromToday(-2) },
        { description: 'Grocery shopping', category: 'Food', amount: 2450, type: 'expense', date: dateFromToday(-3) },
        { description: 'Freelance project', category: 'Freelance', amount: 12500, type: 'income', date: dateFromToday(-5) },
        { description: 'Metro pass', category: 'Transport', amount: 1200, type: 'expense', date: dateFromToday(-7) },
        { description: 'Streaming subscription', category: 'Entertainment', amount: 499, type: 'expense', date: dateFromToday(-9) },
        { description: 'Monthly salary', category: 'Salary', amount: 72000, type: 'income', date: dateFromToday(-34) },
        { description: 'Grocery shopping', category: 'Food', amount: 3200, type: 'expense', date: dateFromToday(-38) },
    ];
}
