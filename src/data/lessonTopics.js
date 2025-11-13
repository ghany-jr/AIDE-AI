// Lesson topics data structure
export const LESSON_TOPICS = [
  {
    id: 'budget_101',
    title: 'Budget 101',
    category: 'Budget',
    summary: 'A plan you\'ll actually use.',
    bullets: [
      'Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings',
      'Track fixed vs. variable expenses',
      'Automate savings on payday'
    ],
    estMins: 3,
    points: 10,
    badge: 'budget_rookie',
    order: 1,
    icon: '📊',
    image: '/budget-101.jpg',
    quiz: [
      {
        question: 'What percentage should go to savings in the 50/30/20 rule?',
        options: ['10%', '20%', '30%', '40%'],
        correct: 1
      },
      {
        question: 'Should you automate your savings?',
        options: ['No, manual is better', 'Yes, set it and forget it', 'Only sometimes', 'Never'],
        correct: 1
      },
      {
        question: 'Fixed expenses include:',
        options: ['Rent and groceries', 'Rent and subscriptions', 'Entertainment and shopping', 'All of the above'],
        correct: 1
      }
    ]
  },
  {
    id: 'scam_signals',
    title: 'Scam Signals',
    category: 'Safety',
    summary: 'Spot red flags fast.',
    bullets: [
      'Urgent + gift card = 🚩 major red flag',
      'Always check sender domain carefully',
      'Never click unknown links or share bank details'
    ],
    estMins: 2,
    points: 15,
    badge: 'shield_learner',
    order: 2,
    icon: '🛡️',
    image: '/scam-signals.png',
    quiz: [
      {
        question: 'A message saying "URGENT: Send gift card now" is:',
        options: ['Definitely a scam', 'Probably legitimate', 'Maybe real', 'I should respond'],
        correct: 0
      },
      {
        question: 'Before clicking a link, you should:',
        options: ['Click immediately', 'Check the sender domain', 'Forward to friends', 'Ignore it'],
        correct: 1
      },
      {
        question: 'You should share bank details when:',
        options: ['Someone asks urgently', 'Via text message', 'Never share online', 'If they seem nice'],
        correct: 2
      }
    ]
  },
  {
    id: 'save_faster',
    title: 'Save Faster',
    category: 'Savings',
    summary: 'Automate your way to goals.',
    bullets: [
      'Set up automatic $5 daily deposits',
      'Round up purchases to nearest ₦100',
      'Save windfalls immediately (50% rule)'
    ],
    estMins: 3,
    points: 10,
    badge: 'saver_pro',
    order: 3,
    icon: '💰',
    image: '/save-faster.jpg',
    quiz: [
      {
        question: 'The best way to save consistently is:',
        options: ['Manual deposits', 'Automation', 'Only when you remember', 'Never save'],
        correct: 1
      },
      {
        question: 'When you get unexpected money, you should:',
        options: ['Spend it all', 'Save 50% immediately', 'Wait and see', 'Give it away'],
        correct: 1
      }
    ]
  },
  {
    id: 'scholarship_radar',
    title: 'Scholarship Radar',
    category: 'Opportunities',
    summary: 'Find real fits now.',
    bullets: [
      'Apply to 3-5 scholarships per month',
      'Look for local and niche opportunities',
      'Never pay to apply - that\'s a scam'
    ],
    estMins: 4,
    points: 15,
    badge: 'opportunity_hunter',
    order: 4,
    icon: '🎓',
    image: '/scholarship-radar.jpg',
    quiz: [
      {
        question: 'You should pay to apply for scholarships:',
        options: ['Always', 'Sometimes', 'Never - that\'s a scam', 'Only if it\'s expensive'],
        correct: 2
      },
      {
        question: 'How many scholarships should you apply to monthly?',
        options: ['1', '3-5', '10+', 'None'],
        correct: 1
      }
    ]
  },
  {
    id: 'credit_basics',
    title: 'Build Credit Basics',
    category: 'Credit',
    summary: 'On-time, low-util, length.',
    bullets: [
      'Pay bills on time (most important)',
      'Keep credit utilization below 30%',
      'Maintain accounts for length of history'
    ],
    estMins: 3,
    points: 12,
    badge: 'credit_builder',
    order: 5,
    icon: '💳',
    image: '/build-credit.png',
    quiz: [
      {
        question: 'The most important factor for credit score is:',
        options: ['Credit utilization', 'Payment history', 'Account age', 'Number of cards'],
        correct: 1
      },
      {
        question: 'You should keep credit utilization below:',
        options: ['50%', '30%', '70%', '100%'],
        correct: 1
      }
    ]
  },
  {
    id: 'no_spend_sprint',
    title: 'No-Spend Sprint',
    category: 'Habits',
    summary: 'Win a 3-day streak.',
    bullets: [
      'Plan your meals to avoid takeout',
      'Use what you have before buying new',
      'Track every expense to stay aware'
    ],
    estMins: 2,
    points: 10,
    badge: 'discipline_master',
    order: 6,
    icon: '🚫',
    image: '/no-spend-sprint.jpg',
    quiz: [
      {
        question: 'A no-spend day means:',
        options: ['Spend nothing', 'Only essentials', 'Spend less', 'Spend more carefully'],
        correct: 1
      },
      {
        question: 'To succeed at no-spend, you should:',
        options: ['Plan ahead', 'Wing it', 'Spend anyway', 'Give up'],
        correct: 0
      }
    ]
  },
  {
    id: 'where_to_save',
    title: 'Where to Save Your Money',
    category: 'Savings',
    summary: 'Smart places to stash your cash.',
    bullets: [
      'Bank savings account: Safe, earns interest (2-5% in Nigeria)',
      'Mobile money wallets: Easy access, some earn interest (e.g., Opay, Palmpay)',
      'Fixed deposits: Higher interest (5-10%), money locked for 30-365 days',
      'Piggy banks at home: For small daily savings, but no interest',
      'Investment apps: Higher returns but more risk (e.g., Cowrywise, Piggyvest)'
    ],
    estMins: 4,
    points: 15,
    badge: 'savings_smart',
    order: 7,
    icon: '🏦',
    image: '/save-faster.jpg',
    quiz: [
      {
        question: 'Which option typically earns the highest interest?',
        options: ['Savings account', 'Fixed deposit', 'Piggy bank at home', 'Mobile wallet'],
        correct: 1
      },
      {
        question: 'For emergency funds, the best option is:',
        options: ['Fixed deposit (locked)', 'Savings account (accessible)', 'Investment apps', 'Under your mattress'],
        correct: 1
      },
      {
        question: 'Mobile money wallets are good for:',
        options: ['Long-term savings only', 'Easy access and small savings', 'High returns', 'Never using'],
        correct: 1
      }
    ]
  },
  {
    id: 'diy_saving_ideas',
    title: 'DIY Saving Ideas',
    category: 'Habits',
    summary: 'Creative ways to save without feeling the pinch.',
    bullets: [
      'Round-up savings: Save the "change" from purchases (₦1,250 → save ₦50)',
      '52-week challenge: Save ₦100 week 1, ₦200 week 2, up to ₦5,200 by year end',
      'No-spend weekends: Skip takeout, cook at home, save ₦2,000-5,000 per weekend',
      'Sell unused items: Old clothes, books, gadgets → turn clutter into cash',
      'Meal prep Sundays: Cook for the week, save ₦3,000-8,000 on weekday meals',
      'Use cashback apps: Get money back on purchases (e.g., Carbon, Kuda)',
      'Skip one luxury per week: No Starbucks, save ₦1,500 → ₦6,000/month'
    ],
    estMins: 5,
    points: 20,
    badge: 'creative_saver',
    order: 8,
    icon: '💡',
    image: '/save-faster.jpg',
    quiz: [
      {
        question: 'The 52-week challenge can save you:',
        options: ['₦2,600', '₦5,200', '₦10,400', '₦1,300'],
        correct: 1
      },
      {
        question: 'Meal prepping can save you:',
        options: ['₦500/month', '₦3,000-8,000/month', 'Nothing', 'More than you earn'],
        correct: 1
      },
      {
        question: 'Round-up savings works by:',
        options: ['Saving exact amounts', 'Saving the "change" from purchases', 'Saving weekly', 'Saving monthly'],
        correct: 1
      }
    ]
  },
  {
    id: 'expense_tracking',
    title: 'Track Your Expenses',
    category: 'Budget',
    summary: 'Know where every naira goes.',
    bullets: [
      'Use apps like Money Lover or Excel to log daily spending',
      'Categorize expenses: Food, Transport, Entertainment, Bills',
      'Review weekly: Spot patterns and leaks (e.g., ₦5,000 on snacks)',
      'Set spending limits per category and stick to them',
      'Track for 30 days to see your real spending habits'
    ],
    estMins: 3,
    points: 12,
    badge: 'tracker_pro',
    order: 9,
    icon: '📝',
    image: '/budget-101.jpg',
    quiz: [
      {
        question: 'How long should you track expenses to see real habits?',
        options: ['1 week', '30 days', '3 months', 'Never'],
        correct: 1
      },
      {
        question: 'You should categorize expenses to:',
        options: ['Make it complicated', 'Spot spending patterns', 'Waste time', 'Ignore them'],
        correct: 1
      },
      {
        question: 'Reviewing expenses weekly helps you:',
        options: ['Forget about money', 'Spot leaks and patterns', 'Spend more', 'Never save'],
        correct: 1
      }
    ]
  },
  {
    id: 'phishing_protection',
    title: 'Phishing Protection',
    category: 'Safety',
    summary: 'Don\'t get hooked by fake links.',
    bullets: [
      'Check sender email carefully: "support@bank.com" vs "support@bankk.com"',
      'Hover over links before clicking to see real URL',
      'Never enter passwords on sites you didn\'t type yourself',
      'Banks never ask for PIN/OTP via email or SMS',
      'When in doubt, call the official number (not from the email)'
    ],
    estMins: 3,
    points: 15,
    badge: 'phish_shield',
    order: 10,
    icon: '🎣',
    image: '/scam-signals.png',
    quiz: [
      {
        question: 'A bank asking for your PIN via email is:',
        options: ['Normal', 'Always a scam', 'Sometimes okay', 'You should respond'],
        correct: 1
      },
      {
        question: 'Before clicking a link, you should:',
        options: ['Click immediately', 'Hover to see the real URL', 'Forward to friends', 'Ignore it'],
        correct: 1
      },
      {
        question: 'If you\'re unsure about an email, you should:',
        options: ['Reply immediately', 'Call the official number', 'Click all links', 'Share your details'],
        correct: 1
      }
    ]
  },
  {
    id: 'side_hustles',
    title: 'Student Side Hustles',
    category: 'Opportunities',
    summary: 'Earn while you learn.',
    bullets: [
      'Freelance writing: ₦5,000-20,000 per article (Upwork, Fiverr)',
      'Tutoring: ₦2,000-5,000/hour for high school subjects',
      'Social media management: ₦10,000-50,000/month per client',
      'Sell digital products: Notes, templates, designs (Gumroad)',
      'Virtual assistant: ₦15,000-40,000/month part-time',
      'Start small: Offer services to friends, build portfolio, scale up'
    ],
    estMins: 4,
    points: 18,
    badge: 'hustler_student',
    order: 11,
    icon: '💼',
    image: '/scholarship-radar.jpg',
    quiz: [
      {
        question: 'A good way to start earning is:',
        options: ['Wait for a big opportunity', 'Start small with friends', 'Never try', 'Only work full-time'],
        correct: 1
      },
      {
        question: 'Freelance writing can earn you:',
        options: ['₦500/article', '₦5,000-20,000/article', 'Nothing', 'Only if you\'re famous'],
        correct: 1
      },
      {
        question: 'To build a side hustle, you should:',
        options: ['Wait forever', 'Build a portfolio and start small', 'Never try', 'Only do free work'],
        correct: 1
      }
    ]
  },
  {
    id: 'credit_score_basics',
    title: 'Understanding Credit Scores',
    category: 'Credit',
    summary: 'What makes your score tick.',
    bullets: [
      'Payment history (35%): Pay bills on time, every time',
      'Credit utilization (30%): Keep balances below 30% of limit',
      'Credit age (15%): Older accounts = better score',
      'Credit mix (10%): Different types (card, loan) help',
      'New credit (10%): Too many new accounts hurts',
      'Check your score free: CreditRegistry, FirstCentral'
    ],
    estMins: 4,
    points: 15,
    badge: 'credit_master',
    order: 12,
    icon: '📈',
    image: '/build-credit.png',
    quiz: [
      {
        question: 'The biggest factor in credit score is:',
        options: ['Credit utilization', 'Payment history', 'Credit age', 'New credit'],
        correct: 1
      },
      {
        question: 'You should keep credit utilization below:',
        options: ['50%', '30%', '70%', '100%'],
        correct: 1
      },
      {
        question: 'You can check your credit score:',
        options: ['Never', 'For free via CreditRegistry', 'Only if you pay', 'Only banks can'],
        correct: 1
      }
    ]
  }
];

// Helper to get lesson by ID
export const getLessonById = (id) => {
  return LESSON_TOPICS.find(lesson => lesson.id === id);
};

// Helper to get lessons by category
export const getLessonsByCategory = (category) => {
  return LESSON_TOPICS.filter(lesson => lesson.category === category);
};

