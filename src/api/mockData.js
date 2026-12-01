// Sample data so the UI runs without the backend.
// Patterns here are illustrative: confirm against each official notification before relying on them.

export const exams = [
  {
    slug: 'ssc-chsl', name: 'SSC CHSL (10+2)', body: 'Staff Selection Commission', category: 'SSC',
    minAge: 18, maxAge: 27,
    description: 'Combined Higher Secondary Level exam for LDC, PA/SA and DEO posts.',
    stages: [
      { name: 'Tier-I', durationMin: 60, totalMarks: 200, negativeMarking: 0.5, sections: [
        { name: 'General Intelligence & Reasoning', numQuestions: 25, marksPerQ: 2 },
        { name: 'General Awareness', numQuestions: 25, marksPerQ: 2 },
        { name: 'Quantitative Aptitude', numQuestions: 25, marksPerQ: 2 },
        { name: 'English Comprehension', numQuestions: 25, marksPerQ: 2 } ] },
      { name: 'Tier-II', durationMin: null, totalMarks: null, negativeMarking: null, sections: [] },
    ],
  },
  {
    slug: 'ibps-po', name: 'IBPS PO', body: 'Institute of Banking Personnel Selection', category: 'Banking',
    minAge: 20, maxAge: 30,
    description: 'Probationary Officer recruitment for participating public sector banks.',
    stages: [
      { name: 'Prelims', durationMin: 60, totalMarks: 100, negativeMarking: 0.25, sections: [
        { name: 'English Language', numQuestions: 30, marksPerQ: 1 },
        { name: 'Quantitative Aptitude', numQuestions: 35, marksPerQ: 1 },
        { name: 'Reasoning Ability', numQuestions: 35, marksPerQ: 1 } ] },
      { name: 'Mains', durationMin: null, totalMarks: null, negativeMarking: null, sections: [] },
    ],
  },
  {
    slug: 'upsc-cse', name: 'UPSC Civil Services', body: 'Union Public Service Commission', category: 'UPSC',
    minAge: 21, maxAge: 32,
    description: 'Three-stage exam for IAS, IPS, IFS and other central services.',
    stages: [
      { name: 'Prelims (GS Paper I)', durationMin: 120, totalMarks: 200, negativeMarking: 0.67, sections: [
        { name: 'General Studies', numQuestions: 100, marksPerQ: 2 } ] },
    ],
  },
];

export const syllabus = {
  'ssc-chsl': [
    { title: 'Quantitative Aptitude', children: [{ title: 'Percentage' }, { title: 'Simple & Compound Interest' }, { title: 'Time, Speed & Distance' }, { title: 'LCM & HCF' }] },
    { title: 'General Intelligence & Reasoning', children: [{ title: 'Number Series' }, { title: 'Blood Relations' }, { title: 'Coding-Decoding' }] },
    { title: 'English Comprehension', children: [{ title: 'Vocabulary' }, { title: 'Grammar' }, { title: 'Reading Comprehension' }] },
    { title: 'General Awareness', children: [{ title: 'Polity' }, { title: 'Economy' }, { title: 'Current Affairs' }] },
  ],
  'ibps-po': [
    { title: 'Quantitative Aptitude', children: [{ title: 'Data Interpretation' }, { title: 'Number Systems' }, { title: 'Simplification' }] },
    { title: 'Reasoning Ability', children: [{ title: 'Puzzles' }, { title: 'Syllogism' }, { title: 'Seating Arrangement' }] },
    { title: 'English Language', children: [{ title: 'Cloze Test' }, { title: 'Error Spotting' }] },
  ],
  'upsc-cse': [
    { title: 'Indian Polity', children: [{ title: 'Constitution' }, { title: 'Parliament' }] },
    { title: 'Indian Economy', children: [{ title: 'Banking' }, { title: 'Budget & Taxation' }] },
    { title: 'History & Geography', children: [{ title: 'Modern India' }, { title: 'Physical Geography' }] },
  ],
};

const q = (id, section, topic, text, options, correct, explanation, difficulty = 'EASY') =>
  ({ id, section, topic, text, options, correctIndex: correct, explanation, difficulty });

export const questions = [
  q(1, 'Quantitative Aptitude', 'Percentage', 'What is 15% of 240?', ['30', '36', '40', '24'], 1, '240 × 15 / 100 = 36.'),
  q(2, 'Quantitative Aptitude', 'Simple & Compound Interest', 'What is the simple interest on ₹5,000 at 8% per annum for 3 years?', ['₹1,000', '₹1,200', '₹1,400', '₹1,600'], 1, 'SI = P × R × T / 100 = 5000 × 8 × 3 / 100 = ₹1,200.'),
  q(3, 'Quantitative Aptitude', 'Time, Speed & Distance', 'A train runs at 60 km/h. How many metres does it cover in one minute?', ['600 m', '1,000 m', '1,200 m', '3,600 m'], 1, '60 km/h = 1 km/min = 1,000 m per minute.'),
  q(4, 'Quantitative Aptitude', 'LCM & HCF', 'What is the LCM of 12 and 18?', ['6', '24', '36', '72'], 2, '12 = 2²×3 and 18 = 2×3², so LCM = 2²×3² = 36.'),
  q(5, 'General Intelligence & Reasoning', 'Number Series', 'Find the next number: 2, 6, 12, 20, 30, ?', ['38', '40', '42', '44'], 2, 'Differences are 4, 6, 8, 10, so the next is 30 + 12 = 42.', 'MEDIUM'),
  q(6, 'General Intelligence & Reasoning', 'Blood Relations', "Pointing to a man, a woman says, \"His mother is the only daughter of my mother.\" How is the woman related to the man?", ['Mother', 'Sister', 'Aunt', 'Daughter'], 0, "The only daughter of the woman's mother is the woman herself, so she is the man's mother.", 'MEDIUM'),
  q(7, 'English Comprehension', 'Vocabulary', 'Choose the synonym of BENEVOLENT.', ['Cruel', 'Kind', 'Lazy', 'Angry'], 1, 'Benevolent means well-meaning and kind.'),
  q(8, 'English Comprehension', 'Grammar', 'Fill in the blank: She has been living here ___ 2015.', ['for', 'since', 'from', 'during'], 1, '"Since" is used with a point in time; "for" is used with a duration.'),
  q(9, 'General Awareness', 'Polity', 'Which Article of the Indian Constitution abolishes untouchability?', ['Article 14', 'Article 15', 'Article 17', 'Article 21'], 2, 'Article 17 abolishes untouchability and forbids its practice in any form.'),
  q(10, 'General Awareness', 'Economy', 'In which year was the Reserve Bank of India established?', ['1921', '1935', '1947', '1949'], 1, 'The RBI was established on 1 April 1935 under the RBI Act, 1934.', 'MEDIUM'),
];

export const tests = [
  { id: 'sample-quiz', type: 'QUIZ', title: 'Mixed practice quiz', durationMin: 10, marksPerQ: 2, negativeMarking: 0.5, questionIds: [1,2,3,4,5,6,7,8,9,10] },
  { id: 'quant-quiz', type: 'QUIZ', title: 'Quantitative Aptitude quiz', durationMin: 5, marksPerQ: 2, negativeMarking: 0.5, questionIds: [1,2,3,4] },
  { id: 'reasoning-quiz', type: 'QUIZ', title: 'Reasoning quiz', durationMin: 3, marksPerQ: 2, negativeMarking: 0.5, questionIds: [5,6] },
];
