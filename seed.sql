-- Insert Modules
INSERT OR IGNORE INTO modules (id, title, description, icon, order_index) VALUES 
  ('budgeting', 'Budgeting Basics', 'Learn how to create and manage a personal budget', '💰', 1),
  ('saving', 'Saving & Investing', 'Build wealth through smart saving and investment strategies', '📈', 2),
  ('credit', 'Credit & Loans', 'Understanding credit scores, loans, and responsible borrowing', '💳', 3),
  ('taxes', 'Income Tax Basics', 'Navigate Indian tax system and file ITR correctly', '📋', 4),
  ('digital', 'Digital Payments', 'Master UPI, net banking, and secure digital transactions', '📱', 5);

-- Insert Free Lessons
INSERT OR IGNORE INTO lessons (id, module_id, title, description, content, duration_minutes, points, price_inr, is_premium, order_index, resources) VALUES 
  ('budget-101', 'budgeting', 'Introduction to Budgeting', 'Learn the 50-30-20 rule and create your first budget', 
   'Welcome to budgeting! The 50-30-20 rule is a simple framework:\n\n**50% for Needs:**\n- Rent/EMI\n- Groceries\n- Utilities (electricity, water, gas)\n- Insurance premiums\n- Basic transportation\n\n**30% for Wants:**\n- Entertainment\n- Dining out\n- Shopping\n- Hobbies\n- Subscriptions (Netflix, Spotify)\n\n**20% for Savings & Debt Repayment:**\n- Emergency fund\n- PPF/NPS contributions\n- Mutual funds/stocks\n- Loan prepayments\n\n**Indian Context:**\nFor a ₹30,000 monthly salary:\n- ₹15,000 for needs\n- ₹9,000 for wants\n- ₹6,000 for savings\n\nAdjust percentages based on your city (metro vs tier-2) and life stage.',
   7, 20, 0, 0, 1,
   '[{"title": "RBI Financial Literacy", "url": "https://www.rbi.org.in/financialeducation/"}, {"title": "Budget Calculator", "url": "https://cleartax.in/s/budget-calculator"}]'),
   
  ('upi-basics', 'digital', 'UPI and Digital India', 'Understanding UPI, BHIM, and safe digital payments', 
   'UPI (Unified Payments Interface) revolutionized Indian payments:\n\n**What is UPI?**\nA real-time payment system by NPCI that enables instant money transfers between bank accounts through mobile.\n\n**Key Features:**\n- Instant 24x7 transfers\n- No bank details needed (just UPI ID)\n- Free for person-to-person transfers\n- Transaction limit: ₹1 lakh per day\n\n**Popular UPI Apps:**\n- Google Pay\n- PhonePe\n- Paytm\n- BHIM (by NPCI)\n- WhatsApp Pay\n\n**Safety Tips:**\n1. Never share UPI PIN with anyone\n2. Verify receiver before sending money\n3. Enable app lock/biometric authentication\n4. Check SMS alerts for all transactions\n5. Report fraud to bank immediately\n\n**Common Scams to Avoid:**\n- Fake payment screenshots\n- Request money scams (you receive request, not money)\n- KYC update frauds\n- Cashback/lottery scams',
   5, 15, 0, 0, 1,
   '[{"title": "NPCI Official", "url": "https://www.npci.org.in/"}, {"title": "UPI Safety Guide", "url": "https://www.npci.org.in/what-we-do/upi/upi-safety"}]'),
   
  ('tax-basics', 'taxes', 'Understanding PAN, Aadhaar & ITR', 'Basics of Indian tax system for beginners', 
   'Every Indian earner needs to understand taxes:\n\n**PAN Card (Permanent Account Number):**\n- 10-character alphanumeric ID\n- Mandatory for financial transactions >₹50,000\n- Required for opening bank accounts, buying property\n- Apply at NSDL/UTIITSL website\n\n**Aadhaar-PAN Linking:**\n- Mandatory for filing ITR\n- Link at incometax.gov.in\n- Deadline extended periodically\n\n**Income Tax Slabs (FY 2024-25) - New Regime:**\n- Up to ₹3 lakh: NIL\n- ₹3-7 lakh: 5%\n- ₹7-10 lakh: 10%\n- ₹10-12 lakh: 15%\n- ₹12-15 lakh: 20%\n- Above ₹15 lakh: 30%\n\n**Important Forms:**\n- Form 16: Salary certificate from employer\n- Form 26AS: Tax credit statement\n- ITR-1: For salaried individuals\n- ITR-2: For capital gains\n\n**Key Deductions (Old Regime):**\n- Section 80C: ₹1.5 lakh (PPF, ELSS, LIC)\n- Section 80D: Health insurance\n- Section 24: Home loan interest\n- HRA: House rent allowance',
   8, 25, 0, 0, 1,
   '[{"title": "Income Tax Portal", "url": "https://www.incometax.gov.in/"}, {"title": "Tax Calculator", "url": "https://cleartax.in/s/income-tax-calculator"}]'),
   
  ('emergency-fund', 'saving', 'Building an Emergency Fund', 'Why you need 6 months of expenses saved', 
   'An emergency fund is your financial safety net:\n\n**What is an Emergency Fund?**\nMoney set aside for unexpected expenses like:\n- Medical emergencies\n- Job loss\n- Major repairs\n- Family emergencies\n\n**How Much to Save?**\n- Minimum: 3 months of expenses\n- Ideal: 6-12 months of expenses\n- For ₹25,000 monthly expenses: ₹1.5-3 lakh fund\n\n**Where to Keep It?**\n1. **Savings Account:** Instant access, 3-4% interest\n2. **Liquid Mutual Funds:** 1-2 day access, 4-6% returns\n3. **Fixed Deposit (with premature withdrawal):** 5-7% interest\n4. **Split Strategy:** 1 month in savings, rest in liquid funds\n\n**Building Your Fund:**\n- Start with ₹1,000 monthly\n- Increase by 10% every 6 months\n- Use bonuses/tax refunds\n- Automate transfers on salary day\n\n**Indian Banks Offering Good Rates:**\n- Kotak 811: Up to 4%\n- IDFC First: Up to 7%\n- IndusInd: Up to 6.75%\n\nRemember: This fund is for emergencies only, not investments!',
   6, 20, 0, 0, 2,
   '[{"title": "RBI on Savings", "url": "https://rbi.org.in/Scripts/PublicationReportDetails.aspx?ID=1154"}]'),
   
  ('cibil-score', 'credit', 'Your CIBIL Score Explained', 'Understanding credit scores in India', 
   'Your CIBIL score determines loan eligibility:\n\n**What is CIBIL Score?**\n- 3-digit number (300-900)\n- Higher score = Better creditworthiness\n- Updated monthly based on credit behavior\n\n**Score Ranges:**\n- 750-900: Excellent (best loan rates)\n- 650-750: Good (standard rates)\n- 550-650: Average (higher rates/may be rejected)\n- 300-550: Poor (likely rejection)\n\n**Factors Affecting Score:**\n1. **Payment History (30%):** Pay EMIs/credit card bills on time\n2. **Credit Utilization (25%):** Use <30% of credit limit\n3. **Credit Age (15%):** Older accounts are better\n4. **Credit Mix (10%):** Secured + unsecured loans\n5. **New Credit (20%):** Too many inquiries hurt score\n\n**How to Improve:**\n- Pay all bills before due date\n- Keep credit card usage <30%\n- Don''t close old credit cards\n- Check report for errors\n- Maintain mix of credit\n\n**Check Your Score:**\n- Free once per year from CIBIL\n- Apps: Paytm, CRED, BankBazaar\n- Banks provide free scores\n\n**Indian Credit Bureaus:**\n- CIBIL (TransUnion)\n- Experian\n- Equifax\n- CRIF High Mark',
   7, 20, 0, 0, 1,
   '[{"title": "CIBIL Official", "url": "https://www.cibil.com/"}, {"title": "Free Credit Report", "url": "https://www.cibil.com/freecibilscore"}]');

-- Insert Premium Lessons
INSERT OR IGNORE INTO lessons (id, module_id, title, description, content, duration_minutes, points, price_inr, is_premium, order_index, resources) VALUES 
  ('mutual-funds-deep', 'saving', 'Mutual Funds Masterclass', 'Complete guide to mutual fund investing in India', 
   'Master mutual fund investing in India:\n\n**Types of Mutual Funds:**\n\n**Equity Funds:**\n- Large Cap: Top 100 companies (lower risk)\n- Mid Cap: 101-250 companies (moderate risk)\n- Small Cap: 251+ companies (high risk)\n- ELSS: Tax saving under 80C\n- Index Funds: Mirror Nifty/Sensex\n\n**Debt Funds:**\n- Liquid Funds: Park money for <1 year\n- Short Duration: 1-3 year goals\n- Corporate Bond: Higher returns, more risk\n- Gilt Funds: Government securities only\n\n**Hybrid Funds:**\n- Balanced Advantage: Dynamic equity-debt mix\n- Aggressive Hybrid: 65-80% equity\n- Conservative Hybrid: 10-25% equity\n\n**How to Select:**\n1. Check 3-5 year returns vs category average\n2. Expense ratio (<1% for equity, <0.5% for debt)\n3. Fund manager experience\n4. AUM >₹500 crore\n5. Exit load and tax implications\n\n**SIP Strategy:**\n- Start with ₹500-1000\n- Increase 10% annually (Step-up SIP)\n- Continue for 10+ years\n- Don''t stop in market downturns\n\n**Tax on Mutual Funds:**\n- STCG: 20% (equity), As per slab (debt)\n- LTCG: 12.5% >₹1.25 lakh (equity), 20% with indexation (debt)\n- Holding: >1 year for equity, >3 years for debt\n\n**Top AMCs in India:**\n- SBI, HDFC, ICICI Prudential, Axis, Kotak',
   15, 50, 99, 1, 3,
   '[{"title": "AMFI Official", "url": "https://www.amfiindia.com/"}, {"title": "Varsity by Zerodha", "url": "https://zerodha.com/varsity/"}]'),
   
  ('tax-planning-pro', 'taxes', 'Advanced Tax Planning', 'Maximize tax savings legally', 
   'Strategic tax planning for Indian taxpayers:\n\n**Choosing Tax Regime:**\n\n**Old Regime Benefits:**\n- Multiple deductions available\n- Good if you have home loan, insurance, investments\n- Break-even at ~₹7.5 lakh income\n\n**New Regime Benefits:**\n- Lower tax rates\n- No investment pressure\n- Standard deduction ₹75,000 (FY 24-25)\n\n**Key Tax-Saving Investments:**\n\n**Section 80C (₹1.5 lakh limit):**\n- PPF: 7.1% tax-free returns, 15-year lock-in\n- ELSS: Market-linked, 3-year lock-in\n- NPS: Extra ₹50,000 under 80CCD(1B)\n- Life insurance premium\n- Children tuition fees\n- Home loan principal\n\n**Other Deductions:**\n- 80D: Health insurance (₹25,000-₹1 lakh)\n- 80E: Education loan interest (no limit)\n- 80TTA: Savings interest (₹10,000)\n- 24(b): Home loan interest (₹2 lakh)\n- 80G: Donations (50-100% deduction)\n\n**HRA Optimization:**\n- Claim minimum of:\n  1. Actual HRA received\n  2. 50% salary (metros) or 40% (non-metros)\n  3. Rent paid - 10% of salary\n\n**Tax Harvesting:**\n- Book losses to offset gains\n- Rebalance portfolio in March\n- Use ₹1.25 lakh LTCG exemption\n\n**Year-end Checklist:**\n- Submit investment proofs\n- Declare other income\n- Update Form 12BB\n- Claim LTA if traveling',
   20, 75, 149, 1, 2,
   '[{"title": "Tax Planning Guide", "url": "https://cleartax.in/s/tax-planning"}, {"title": "NPS Calculator", "url": "https://www.npstrust.org.in/nps-calculator"}]'),
   
  ('stock-market-basics', 'saving', 'Stock Market for Beginners', 'Start investing in Indian stock market', 
   'Your guide to Indian stock markets:\n\n**Stock Market Basics:**\n\n**Exchanges:**\n- NSE (National Stock Exchange): Nifty 50\n- BSE (Bombay Stock Exchange): Sensex\n\n**Account Requirements:**\n1. Demat Account: Holds shares electronically\n2. Trading Account: Buy/sell interface\n3. Bank Account: Fund transfers\n\n**Choosing a Broker:**\n- Discount: Zerodha, Groww, Upstox (₹20/trade)\n- Full-service: HDFC Sec, ICICI Direct (0.5% brokerage)\n\n**Investment Approaches:**\n\n**Fundamental Analysis:**\n- P/E Ratio: <20 generally good\n- P/B Ratio: <3 for most sectors\n- ROE: >15% is healthy\n- Debt/Equity: <1 is safe\n- Read annual reports\n\n**Index Investing:**\n- Nifty 50: Top 50 companies\n- Nifty Next 50: Companies 51-100\n- Sensex: Top 30 BSE companies\n- Start with index ETFs/funds\n\n**IPO Investing:**\n- Check grey market premium\n- Read DRHP carefully\n- Apply through ASBA\n- Retail quota: 35% of issue\n\n**Risk Management:**\n- Never invest borrowed money\n- Start with 10% of savings\n- Diversify across sectors\n- Keep 6-month emergency fund\n- Use stop losses\n\n**Taxation:**\n- STT: 0.1% on equity delivery\n- STCG: 20% (<1 year holding)\n- LTCG: 12.5% >₹1.25 lakh (>1 year)',
   25, 100, 199, 1, 4,
   '[{"title": "NSE Investor Education", "url": "https://www.nseindia.com/investor-education"}, {"title": "SEBI Investor Education", "url": "https://investor.sebi.gov.in/"}]');

-- Insert Quizzes for each lesson
INSERT OR IGNORE INTO quizzes (id, lesson_id, question, options, correct_answer, explanation, points) VALUES 
  ('q1-budget', 'budget-101', 'According to the 50-30-20 rule, what percentage should go to savings?', 
   '["10%", "20%", "30%", "50%"]', 1, 'The 50-30-20 rule allocates 20% to savings and debt repayment', 5),
   
  ('q2-budget', 'budget-101', 'For a ₹40,000 monthly salary, how much should ideally go to needs?', 
   '["₹8,000", "₹12,000", "₹20,000", "₹30,000"]', 2, '50% of ₹40,000 = ₹20,000 should go to needs', 5),
   
  ('q1-upi', 'upi-basics', 'What is the daily UPI transaction limit for person-to-person transfers?', 
   '["₹10,000", "₹50,000", "₹1 lakh", "₹2 lakh"]', 2, 'UPI allows up to ₹1 lakh per day for P2P transfers', 5),
   
  ('q2-upi', 'upi-basics', 'Which organization developed UPI?', 
   '["RBI", "NPCI", "SEBI", "NITI Aayog"]', 1, 'NPCI (National Payments Corporation of India) developed UPI', 5),
   
  ('q1-tax', 'tax-basics', 'What is the tax rate for income between ₹3-7 lakh in new regime?', 
   '["0%", "5%", "10%", "20%"]', 1, 'New tax regime charges 5% tax for income between ₹3-7 lakh', 5),
   
  ('q2-tax', 'tax-basics', 'What is the maximum deduction under Section 80C?', 
   '["₹50,000", "₹1 lakh", "₹1.5 lakh", "₹2 lakh"]', 2, 'Section 80C allows maximum deduction of ₹1.5 lakh', 5),
   
  ('q1-emergency', 'emergency-fund', 'What is the ideal emergency fund size?', 
   '["1 month expenses", "3 months expenses", "6-12 months expenses", "24 months expenses"]', 2, 
   'Ideally, maintain 6-12 months of expenses as emergency fund', 5),
   
  ('q1-cibil', 'cibil-score', 'What is considered an excellent CIBIL score?', 
   '["300-550", "550-650", "650-750", "750-900"]', 3, 'A score of 750-900 is considered excellent', 5),
   
  ('q2-cibil', 'cibil-score', 'What percentage of credit limit usage is recommended?', 
   '["Less than 30%", "Less than 50%", "Less than 70%", "100%"]', 0, 
   'Keep credit utilization below 30% for a good credit score', 5);

-- Insert Badges
INSERT OR IGNORE INTO badges (id, name, description, icon, points_required, category) VALUES 
  ('starter', 'Finance Starter', 'Complete your first lesson', '🌟', 10, 'milestone'),
  ('quiz-master', 'Quiz Master', 'Score 100% in 5 quizzes', '🎯', 50, 'achievement'),
  ('saver', 'Smart Saver', 'Complete all saving lessons', '💎', 100, 'module'),
  ('tax-expert', 'Tax Expert', 'Complete all tax lessons', '📊', 100, 'module'),
  ('digital-native', 'Digital Native', 'Complete all digital payment lessons', '📱', 100, 'module'),
  ('investor', 'Budding Investor', 'Complete investment lessons', '📈', 150, 'module'),
  ('scholar', 'Finance Scholar', 'Complete 10 lessons', '🎓', 200, 'milestone'),
  ('guru', 'Finance Guru', 'Complete all free lessons', '👑', 500, 'ultimate');