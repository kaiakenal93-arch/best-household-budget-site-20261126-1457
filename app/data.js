// Home Ledger — the example household's own figures.
// Every number on the site comes from this file. The site labels the
// household as an example, and the Planner lets anyone replace these
// numbers with their own. All sums check out: needs $3,000 + wants $540
// + savings $1,660 = take-home $5,200. Goal contributions ($1,000 +
// $300 + $360) add up to the $1,660 savings total. Bills total $2,155.

export const EXAMPLE = {
  label: 'Example household',
  income: 5200,
  expenses: [
    { id: 'housing', name: 'Housing', amount: 1650, category: 'needs' },
    { id: 'groceries', name: 'Groceries', amount: 620, category: 'needs' },
    { id: 'transport', name: 'Transport', amount: 340, category: 'needs' },
    { id: 'utilities', name: 'Utilities', amount: 210, category: 'needs' },
    { id: 'insurance', name: 'Insurance', amount: 180, category: 'needs' },
    { id: 'dining', name: 'Dining out', amount: 240, category: 'wants' },
    { id: 'subscriptions', name: 'Subscriptions', amount: 65, category: 'wants' },
    { id: 'fun', name: 'Fun money', amount: 180, category: 'wants' },
    { id: 'gym', name: 'Gym', amount: 55, category: 'wants' },
    { id: 'emergency', name: 'Emergency fund', amount: 1000, category: 'savings' },
    { id: 'holiday', name: 'Holiday fund', amount: 300, category: 'savings' },
    { id: 'car', name: 'New car fund', amount: 360, category: 'savings' },
  ],
  goals: [
    { id: 'emergency', name: 'Emergency fund', target: 10000, have: 6400 },
    { id: 'holiday', name: 'Holiday', target: 2400, have: 900 },
    { id: 'car', name: 'New car', target: 8000, have: 2100 },
  ],
  bills: [
    { id: 'rent', name: 'Rent', amount: 1650, day: 1 },
    { id: 'electric', name: 'Electric', amount: 110, day: 8 },
    { id: 'internet', name: 'Internet', amount: 65, day: 12 },
    { id: 'phone', name: 'Phone', amount: 95, day: 15 },
    { id: 'insurance-bill', name: 'Insurance', amount: 180, day: 20 },
    { id: 'gym-bill', name: 'Gym', amount: 55, day: 25 },
  ],
};

export const CATEGORIES = {
  needs: { label: 'Needs', color: '#1d4d3b', light: '#dcebe2' },
  wants: { label: 'Wants', color: '#d9931e', light: '#f7e8c8' },
  savings: { label: 'Savings', color: '#2f6f8f', light: '#d8e8f0' },
};

// The 50/30/20 guide: 50% needs, 30% wants, 20% savings — the rule of
// thumb popularised by Elizabeth Warren's book All Your Worth.
export const GUIDE = { needs: 50, wants: 30, savings: 20 };

// Month names for goal projections ("Mar 2027" style).
export const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];
