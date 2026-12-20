/* Optimise Your Health v5: game content (English source text). © 2026 Harpreet Raj Singh.
   Two kinds of content live here and are kept apart on purpose:
   1. GAME RULES (PILLARS, HABITS, EVENTS, CHAINS, MODES, PASSES, COSMETICS): invented, simplified mechanics. Numbers are game points, not medical data.
   2. REAL FACTS (FACTS): short, labelled "Did you know" notes, each with a named public source and link, checked on 26 Oct 2026.
   Everything is general-population information, never personal medical advice.
   Hindi and Punjabi text lives in oyh-i18n.js under the same keys. */
'use strict';
(function (root) {
const OYH = root.OYH_DATA = {};
OYH.VERSION = '5.0.0';

/* ---------- modes (real differences in length, pool, drains, hints, quizzes and content) ---------- */
OYH.MODES = {
  school: { e: '🎒', T: 6, m0: 5, energy: 9, drain: { slp: 1, str: 0.6, jnk: 0.3, scr: 0.6 }, preview: 'exact', quiz: [1, 4], quizOpts: 2, curveball: 0, floor: 45, decay: 1.5, careTarget: 3 },
  college: { e: '🎓', T: 8, m0: 6, energy: 9, drain: { slp: 1, str: 1, jnk: 0.3, scr: 0.6 }, preview: 'arrows', quiz: [2, 5], quizOpts: 3, curveball: 0, floor: 0, decay: 2, careTarget: 4 },
  adult: { e: '💼', T: 10, m0: 6, energy: 9, drain: { slp: 1, str: 1.5, jnk: 0.5, scr: 0.5 }, preview: 'hidden', quiz: [], quizOpts: 3, curveball: 0.4, floor: 0, decay: 2, careTarget: 5 },
};
OYH.MODE_TEXT = {
  school: { name: 'School', age: 'Ages 10–14', tag: 'Build happy habits. Clear hints, hard to fail.' },
  college: { name: 'College', age: 'Ages 15–22', tag: 'Exams, hostels, fests. Hidden costs and quick quizzes.' },
  adult: { name: 'Adult / Expert', age: 'Work + family', tag: 'Deadlines, family, curveballs. Effects compound. No hints.' },
};

/* ---------- calendar: each turn is one typical week from the next month, so a run shows the seasons ---------- */
OYH.MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Ayurveda's six ritus (approximate months): game flavour + the "seasonal & local food" bonus
OYH.RITU = [
  { id: 'shishir', months: [0, 1], e: '❄️', name: 'Shishir (late winter)' },
  { id: 'vasant', months: [2, 3], e: '🌸', name: 'Vasant (spring)' },
  { id: 'grishma', months: [4, 5], e: '☀️', name: 'Grishma (summer)' },
  { id: 'varsha', months: [6, 7], e: '🌧️', name: 'Varsha (monsoon)' },
  { id: 'sharad', months: [8, 9], e: '🍂', name: 'Sharad (autumn)' },
  { id: 'hemant', months: [10, 11], e: '🧣', name: 'Hemant (early winter)' },
];
OYH.RITU_TIP = {
  shishir: 'Tradition says: warm, nourishing meals and an oil massage suit the cold months.',
  vasant: 'Tradition says: lighter meals and more movement as spring arrives.',
  grishma: 'Tradition says: cooling, light food, plenty of water and rest in the midday heat.',
  varsha: 'Tradition says: warm, easily digestible food in the monsoon.',
  sharad: 'Tradition says: as the rains end, ease back into a regular routine.',
  hemant: 'Tradition says: appetite rises in early winter; enjoy wholesome, warm food.',
};

/* ---------- the six pillars (v5). daily: counts toward a "balanced week" and the Healthy Habits Index ---------- */
OYH.PILLARS = [
  { id: 'food', e: '🥗', c: '#3f9d68', name: 'Nutrition', short: 'Food', daily: 1 },
  { id: 'move', e: '🏃', c: '#2f969b', name: 'Physical activity', short: 'Move', daily: 1 },
  { id: 'sleep', e: '😴', c: '#5b7fcf', name: 'Sleep', short: 'Sleep', daily: 1 },
  { id: 'calm', e: '🧘', c: '#9a84cf', name: 'Stress management', short: 'Calm', daily: 1 },
  { id: 'habit', e: '🪥', c: '#eea63a', name: 'Healthy habits', short: 'Habits', daily: 1 },
  { id: 'care', e: '🩺', c: '#e2706a', name: 'Preventive check-ups', short: 'Check-ups', daily: 0, slow: 0.5 },
];
OYH.PILLAR_TEXT = {
  food: 'Balanced plate, fruit and veg, whole grains, water (ICMR-NIN My Plate, WHO).',
  move: 'Moving every day: play, walk, sport, strength (WHO 2020).',
  sleep: 'Enough sleep at regular times.',
  calm: 'Coping with stress: calm, connection, fun and meaning.',
  habit: 'Hygiene, screen limits, saying no to tobacco and alcohol, daily routine.',
  care: 'General reminders: check-ups as a doctor advises, vaccines, safety.',
};
OYH.VITALS = [
  { id: 'energy', e: '⚡', name: 'Energy' }, { id: 'mood', e: '😊', name: 'Mood' },
  { id: 'immunity', e: '🛡️', name: 'Immunity' }, { id: 'focus', e: '🎯', name: 'Focus' },
];
// long-term scores (game measures, not medical ones)
OYH.LONG = [
  { id: 'hhi', e: '🌱', name: 'Healthy Habits Index', d: 'How steadily you covered the daily pillars.' },
  { id: 'pcs', e: '🩺', name: 'Preventive Care Score', d: 'Check-ups, vaccines and safety basics remembered.' },
  { id: 'rs', e: '🪨', name: 'Resilience Score', d: 'Calm, sleep and connection that buffer hard weeks.' },
];
OYH.RES = [{ id: 'e', e: '⚡', name: 'Energy' }]; // one shared weekly pool
// hidden "life accumulators" (game mechanics): sleep debt, stress, convenience-food load, late screens, bond bank, fitness
OYH.ACC = { slp: 'Sleep debt', str: 'Stress', jnk: 'Junk-food load', scr: 'Late-night screens', bnd: 'Bond bank', fit: 'Fitness base' };

/* ---------- weekly habits (game rules). cost = ⚡ energy from the one shared weekly pool; fx: pillar / accumulator deltas.
   trad: Ayurveda / yoga tradition theme (a traditional practice, not a treatment). once: one time per run. modes: s c a ---------- */
const H = (id, p, e, cost, fx, modes, name, desc, extra) => Object.assign({ id, p, e, cost, fx, modes, name, desc }, extra || {});
OYH.HABITS = [
  // Nutrition
  H('thali', 'food', '🍛', 3, { food: 5, jnk: -2 }, 'sca', 'Home-cooked thali', 'Dal, sabzi, roti or rice, curd and salad: half the plate veggies and fruit.'),
  H('grains', 'food', '🌾', 2, { food: 3, jnk: -1, fit: 0.5 }, 'sca', 'Whole grains & millets', 'Bajra roti, ragi dosa, dalia or brown rice instead of refined flour.'),
  H('fruit', 'food', '🍎', 1, { food: 2, jnk: -1 }, 'sca', 'Fruit & veg snack', 'Swap a packet snack for fruit, roasted chana or cucumber.'),
  H('seasonal', 'food', '🥭', 2, { food: 3, jnk: -1 }, 'sca', 'Seasonal & local foods', 'What is fresh at the sabzi mandi this month. Bonus when it matches the season (ritucharya).', { trad: 1, season: 1 }),
  H('mindful', 'food', '🫗', 1, { food: 2, jnk: -1, calm: 0.5 }, 'sca', 'Mindful eating & water', 'Eat slowly without screens and sip water through the day (warm, if you like, as tradition suggests).', { trad: 1 }),
  // Physical activity
  H('walk', 'move', '🚶', 2, { move: 4, fit: 1, str: -0.5 }, 'sca', 'Walk, cycle or play outside', 'Every bit of movement counts. Take the stairs, cycle to class, walk after dinner.'),
  H('sport', 'move', '🏸', 3, { move: 6, fit: 2, calm: 1, str: -1 }, 'sca', 'Sport or strength training', 'Badminton, kabaddi, the gym or a dance class. Needs good sleep to recover.', { intense: 1 }),
  H('active', 'move', '🪜', 1, { move: 2, fit: 0.5 }, 'sca', 'Active breaks', 'Stand up every half hour, take the stairs, walk while on a call.'),
  H('strength', 'move', '💪', 2, { move: 4, fit: 1.5 }, 'sca', 'Strength & balance', 'Squats, push-ups, skipping or carrying the shopping. Muscles count too.'),
  // Sleep
  H('sleep', 'sleep', '😴', 3, { slp: -3, sleep: 5 }, 'sca', 'Early to bed, early to rise', 'Lights out on time for a full night: kids 9–12 h, teens 8–10 h, adults 7+ h.', { noTax: 1 }),
  H('routine', 'sleep', '⏰', 1, { slp: -1, sleep: 2 }, 'sca', 'Same sleep, same wake-up', 'Bed and wake-up at the same times, weekends included.', { noTax: 1 }),
  H('winddown', 'sleep', '🌙', 1, { slp: -0.5, scr: -1, sleep: 2, str: -0.5 }, 'sca', 'Wind-down hour', 'Dim lights, a book, a warm bath. Screens away.', { noTax: 1 }),
  // Stress management (calm, connection, meaning and fun)
  H('yoga', 'calm', '🧘', 2, { calm: 3, move: 1, str: -1.5, fit: 0.5 }, 'sca', 'Yoga & pranayama', 'Surya namaskar, a few asanas and slow breathing.', { trad: 1, noTax: 1 }),
  H('quiet', 'calm', '🙏', 2, { calm: 4, str: -2 }, 'sca', 'Quiet time', 'Prayer, meditation, gratitude or simple reflection. Any faith or none, whatever gives you calm.', { noTax: 1 }),
  H('gratitude', 'calm', '📝', 1, { calm: 2, str: -0.5 }, 'ca', 'Gratitude note before bed', 'Three good things from today. Even "the chai was perfect" counts.', { noTax: 1 }),
  H('family', 'calm', '👨‍👩‍👧', 2, { calm: 3, bnd: 2, str: -0.5 }, 'sca', 'Family meal or ritual', 'Dinner together, Sunday paratha breakfast, evening chai on the balcony.', { social: 1 }),
  H('friend', 'calm', '🤗', 2, { calm: 3, bnd: 1, str: -0.5 }, 'sca', 'Meet or call a friend', 'A real conversation, not just a sticker reply.', { social: 1 }),
  H('help', 'calm', '🤝', 2, { calm: 3, bnd: 1 }, 'sca', 'Help someone / seva', 'Teach a neighbour\'s kid, volunteer, serve at a community kitchen.', { social: 1 }),
  H('nature', 'calm', '🌳', 1, { calm: 2, move: 1, str: -1 }, 'sca', 'Nature & sunlight time', 'A park, a terrace garden, a riverside bench. Phone stays in the pocket.'),
  H('play', 'calm', '🎸', 2, { calm: 3, move: 1, str: -1 }, 'sca', 'Hobby or play', 'Music, dance, gully cricket, painting, cooking something new.'),
  H('hangout', 'calm', '😂', 2, { calm: 3, bnd: 1, str: -0.5 }, 'sca', 'Hang out & laugh', 'Chai, gossip, terrible jokes. Joy counts too.', { social: 1 }),
  H('read', 'calm', '📖', 2, { calm: 2, str: -0.5 }, 'sca', 'Read, puzzle or learn a skill', 'A novel, chess, a coding tutorial, sudoku in the newspaper.'),
  H('plan', 'calm', '🗒️', 2, { calm: 2, str: -1.5 }, 'sca', 'Plan the week', 'Big tasks split into small steps, with breaks. Less last-minute panic.'),
  H('boundary', 'calm', '🛑', 1, { calm: 1.5, str: -2 }, 'ca', 'Log off on time', 'Notifications off after work. The email can wait until 10 a.m.', { noTax: 1 }),
  H('series', 'calm', '🎬', 1, { calm: 1.5, scr: 1 }, 'sca', 'Movie or series night', 'One episode is a treat. Six is a lifestyle.', { noTax: 1 }),
  // Healthy habits
  H('hygiene', 'habit', '🧼', 1, { habit: 3, hyg: 1 }, 'sca', 'Hygiene basics', 'Wash hands with soap, brush twice a day, keep nails short. Low effort, big payoff.'),
  H('curfew', 'habit', '📵', 1, { habit: 2, scr: -3, slp: -0.5 }, 'sca', 'Phone out of the bedroom', 'A screen curfew an hour before sleep. The memes will still be there tomorrow.', { noTax: 1 }),
  H('screens', 'habit', '⏱️', 1, { habit: 2, scr: -1.5 }, 'sca', 'Screen-time limit', 'A daily limit for games and reels. When it\'s up, step outside.'),
  H('nothanks', 'habit', '🚭', 1, { habit: 3, str: -0.5 }, 'sca', 'Tobacco-free, alcohol-free', 'Practise a friendly "no thanks" to tobacco, vapes and alcohol.'),
  H('morning', 'habit', '🌅', 1, { habit: 2, sleep: 1, slp: -0.5 }, 'sca', 'Dinacharya morning routine', 'Wake on time, brush, a glass of water, a stretch: a traditional daily routine.', { trad: 1 }),
  H('abhyanga', 'habit', '🫙', 2, { habit: 2, calm: 2, slp: -1, str: -1 }, 'ca', 'Dinacharya: oil massage & warm bath', 'Abhyanga, the traditional self-massage with sesame, mustard or coconut oil, then a warm bath.', { trad: 1, noTax: 1 }),
  H('herbs', 'habit', '🍵', 1, { habit: 1, calm: 1.5, slp: -0.5 }, 'sca', 'Kitchen-herb ritual', 'Tulsi-adrak chai, ajwain water or haldi doodh as a cosy wind-down. Comfort, not a cure.', { trad: 1, noTax: 1 }),
  // Preventive check-ups (general reminders only, never a personal schedule)
  H('checkup', 'care', '🩺', 3, { care: 8, chk: 1, str: -0.5 }, 'sca', 'Preventive check-up', 'A routine check-up as your doctor advises. Kids: dental and eyes too.', { once: 1 }),
  H('dental', 'care', '🦷', 2, { care: 6, hyg: 1 }, 'sca', 'Dental check-up', 'A dentist visit as advised. Ask how to brush and floss well.', { once: 1 }),
  H('bpcheck', 'care', '💓', 2, { care: 6, chk: 1 }, 'ca', 'Blood pressure check', 'High blood pressure often has no symptoms. Get it checked as a doctor advises.', { once: 1 }),
  H('bpfamily', 'care', '👵', 1, { care: 5, bnd: 1 }, 's', 'Remind family about BP checks', 'Ask the grown-ups when they last had their blood pressure checked.', { once: 1 }),
  H('vaccine', 'care', '💉', 1, { care: 5 }, 'sca', 'Vaccine card check', 'Ask a doctor (kids: with a parent) if vaccines are up to date on the national schedule.', { once: 1 }),
  H('safety', 'care', '⛑️', 1, { care: 3, habit: 0.5 }, 'sca', 'Safety basics', 'Helmet on two-wheelers, seatbelt in the car, a first-aid kit at home.'),
  H('healthq', 'care', '📋', 1, { care: 3, str: -0.5 }, 'ca', 'Health questions list', 'Note your questions for the next doctor visit so nothing is forgotten.'),
  H('eyes', 'care', '👀', 1, { care: 2, scr: -0.5 }, 'sca', 'Eye-rest breaks', 'Look far away now and then during screen time; eye checks as advised.'),
];

/* ---------- event cards (humour + real-life trade-offs). Each choice: cost = ⚡ energy, fx now, l (later) = [{in: weeks, fx, m: message}].
   months: optional month numbers (0 = Jan) when the card fits the calendar. day: a real health awareness day. ---------- */
const C = (label, cost, fx, l) => ({ label, cost, fx, l: l || [] });
const E = (id, e, modes, months, title, text, choices, extra) => Object.assign({ id, e, modes, months, title, text, choices }, extra || {});
OYH.EVENTS = [
  E('monsoon', '☔', 'sca', [6, 7], 'Monsoon cancels your walk', 'The sky has opened like a pressure-cooker lid. Your evening walk is officially a swim.', [
    C('Indoor yoga and stretching', 2, { calm: 2, move: 2, str: -1 }),
    C('Couch, chai and pakoras', 0, { calm: 1, jnk: 2 }),
    C('Bollywood dance with family', 2, { move: 3, calm: 2, bnd: 1 })], { fact: 'ritucharya' }),
  E('diwali', '🪔', 'sca', [9, 10], 'Diwali: the mithai mountain', 'Every neighbour has sent a box. The kaju katli is making direct eye contact.', [
    C('Enjoy a few, share the rest', 1, { calm: 2, bnd: 1, jnk: 1 }),
    C('It\'s festival! Eat everything', 0, { calm: 2, jnk: 4 }, [{ in: 1, fx: { en: -1, food: -3 }, m: 'sugarcrash' }]),
    C('Gift fruit and dry-fruit platters instead', 2, { food: 3, calm: 2, bnd: 1 })], { fact: 'sugar' }),
  E('wedding', '💍', 'ca', [10, 11, 0, 1], 'Cousin\'s 3-day wedding', 'Sangeet till 2 a.m., haldi at 9. Your aunt asks when YOUR wedding is.', [
    C('All in: dance at every function', 5, { calm: 3, move: 3, bnd: 2, slp: 3, jnk: 1 }, [{ in: 1, fx: { en: -1 }, m: 'weddinghangover' }]),
    C('Key functions only, sleep in between', 3, { calm: 3, bnd: 1, move: 1 }),
    C('Skip it, cite a "deadline"', 0, { str: 1, bnd: -2 }, [{ in: 2, fx: { calm: -3 }, m: 'familyremembers' }])]),
  E('exams', '📝', 'sc', [8, 11, 1, 2], 'Exams next week', 'The syllabus is 14 chapters. You have read the title page with great confidence.', [
    C('Steady revision and proper sleep', 2, { sleep: 3, calm: 1, slp: -1, str: -0.5 }),
    C('All-nighter fuelled by chai', 1, { slp: 4, str: 1 }, [{ in: 1, fx: { calm: -3, at: -1 }, m: 'focuscrash' }]),
    C('Study group with friends', 2, { calm: 2, bnd: 1, str: -1 })], { fact: 'sleeplearn' }),
  E('deadline', '💻', 'a', null, 'Boss: "Small change, by EOD?"', 'It is 6:58 p.m. The "small change" has 14 sub-points and a pie chart.', [
    C('Overtime till midnight', 2, { slp: 3, str: 3 }, [{ in: 2, fx: { move: -3 }, m: 'backache' }]),
    C('Negotiate: deliver tomorrow morning', 1, { calm: 1, str: -1 }),
    C('Do 80% now, then family dinner', 2, { calm: 2, bnd: 1, str: 1 })], { fact: 'longhours' }),
  E('groupchat', '📱', 'sca', null, 'Group chat, 1 a.m.', '427 unread messages. Someone has started a poll on the best samosa in the city.', [
    C('Mute it and sleep', 1, { sleep: 2, slp: -1, scr: -1 }),
    C('Scroll memes till 3 a.m.', 1, { calm: 1, scr: 3, slp: 2 }),
    C('One meme, then phone away', 1, { habit: 1, bnd: 0.5, scr: -1 })], { fact: 'sleep_habits' }),
  E('samosa', '☕', 'ca', null, 'Canteen: samosa o\'clock', 'Fresh samosas, sweet chai and the best gossip of the week.', [
    C('One samosa, one chai, great chat', 1, { calm: 2, bnd: 1, jnk: 1 }),
    C('Make it a daily ritual', 1, { calm: 1, jnk: 3 }, [{ in: 2, fx: { food: -3, en: -1 }, m: 'samosacreep' }]),
    C('Fruit chaat and a walk', 2, { food: 2, move: 2, jnk: -1 })], { fact: 'nin_upf' }),
  E('stairs', '🛗', 'sca', null, 'The lift is broken', 'The stairs called. They miss you.', [
    C('Take the stairs, cheerfully', 1, { move: 3, fit: 1 }),
    C('Wait 20 minutes for the repair', 1, { str: 0.5 }),
    C('Stair race with a friend', 1, { move: 3, calm: 1, bnd: 0.5 })], { fact: 'nin_busy' }),
  E('nani', '🥛', 'sca', [10, 11, 0, 1], 'Nani prescribes haldi doodh', 'You sneezed once. Nani has activated Full Ayurveda Mode.', [
    C('Drink it, early night', 1, { sleep: 2, slp: -1, bnd: 1 }),
    C('Politely decline, nap instead', 1, { slp: -1 }),
    C('Learn her recipe', 2, { bnd: 2, calm: 1, habit: 1 })], { fact: 'turmeric' }),
  E('sneeze', '🤧', 'sca', [6, 7, 11, 0], 'The big sneeze', 'Your classmate or colleague sneezes like a thunderclap. Then shares his chips.', [
    C('Wash hands, keep distance', 1, { habit: 2, hyg: 1 }),
    C('Share the chips, it\'s friendship', 0, { bnd: 0.5 }, [{ in: 1, fx: { sick: 1 }, m: 'caughtcold' }]),
    C('Suggest rest, open window', 1, { habit: 1, hyg: 1, bnd: 0.5 })], { fact: 'hand' }),
  E('friendneed', '💬', 'sca', null, 'A friend needs to talk', 'It\'s 10 p.m. and they\'re not okay.', [
    C('Call and really listen', 3, { calm: 3, bnd: 2, slp: 1 }, [{ in: 3, fx: { calm: 2, str: -2 }, m: 'friendreturns' }]),
    C('Send a heart emoji', 0, { bnd: 0.5 }),
    C('Walk together tomorrow morning', 2, { calm: 2, move: 2, bnd: 1 })], { fact: 'lonely' }),
  E('sunday', '🌅', 'sca', null, 'A free Sunday morning', 'No alarms, no plans, no one asking for anything. Suspicious, but nice.', [
    C('Park walk in the morning sun', 2, { move: 3, calm: 2, str: -1 }),
    C('Sleep till noon', 1, { slp: -2, sleep: 1 }),
    C('Visit a quiet sacred place', 2, { calm: 4, str: -1 })], { fact: 'nature' }),
  E('biryani', '🛵', 'ca', null, 'Midnight biryani: 60% off', 'The app knows you are awake. The app knows you are hungry.', [
    C('Order it', 0, { calm: 1, jnk: 3, slp: 1 }),
    C('Make a quick khichdi', 2, { food: 3, jnk: -1 }),
    C('Split one with flatmates', 0, { bnd: 1, jnk: 1 })], { fact: 'salt' }),
  E('cricket', '🏏', 'sca', null, 'India vs Australia, final over', 'Six needed off two balls. Your heart rate is doing its own cardio.', [
    C('Watch and shout with family', 2, { calm: 2, bnd: 1, slp: 1 }),
    C('Alone till 1 a.m., snacks', 1, { calm: 1, jnk: 1, slp: 2 }),
    C('Score updates only, sleep on time', 1, { sleep: 2, slp: -1 })]),
  E('holi', '🎨', 'sca', [2], 'Holi: colours incoming', 'Your white kurta never stood a chance.', [
    C('Play with natural colours and friends', 2, { calm: 3, move: 2, bnd: 1 }),
    C('Hide indoors with the curtains shut', 0, { calm: -1 }),
    C('Play, then help clean up', 3, { calm: 2, move: 2, bnd: 1, habit: 1 })]),
  E('parents', '🩺', 'a', null, 'Papa\'s BP machine: "Error"', 'He insists the machine is wrong. He also insists on extra salt.', [
    C('Book check-ups for both of you', 3, { care: 6, chk: 1, bnd: 1 }, [{ in: 2, fx: { str: -2, calm: 1 }, m: 'earlycatch' }]),
    C('"Next month, maybe"', 0, {}, [{ in: 2, fx: { str: 2 }, m: 'worry' }]),
    C('Buy a new one, laugh', 1, { calm: 1, bnd: 0.5 })], { fact: 'htn' }),
  E('volcano', '🌋', 'a', null, 'Science project due tomorrow', 'It requires a working volcano. Nobody in the house owns baking soda.', [
    C('Build it together, late night', 3, { calm: 2, bnd: 2, slp: 1 }),
    C('Order a ready-made one online', 1, { bnd: -1 }),
    C('Let them lead, you assist', 2, { calm: 2, bnd: 1.5 })]),
  E('tiffin', '🍱', 's', null, 'Tiffin swap market', 'Your friend has aloo paratha. You have... cut fruit. Negotiations begin.', [
    C('Swap half and share both', 0, { food: 1, bnd: 1 }),
    C('Eat your own dal-roti and fruit', 0, { food: 3 }),
    C('Skip lunch to play cricket', 1, { move: 2, food: -2 }, [{ in: 1, fx: { en: -1 }, m: 'hungry' }])], { fact: 'fruitveg' }),
  E('cartoon', '📺', 's', null, 'Homework vs cartoons', 'The episode is 22 minutes. The homework is "just two pages". Both are lies.', [
    C('Homework first, then watch', 2, { calm: 1, habit: 1, str: -1 }),
    C('Watch three episodes', 1, { scr: 1, str: 1 }, [{ in: 1, fx: { str: 1 }, m: 'teacher' }]),
    C('Homework on call with friend', 2, { bnd: 1, str: -0.5 })], { fact: 'sitting' }),
  E('cycle', '🚲', 's', null, 'A new bicycle!', 'It has gears, a bell and absolutely no brakes on your excitement.', [
    C('Cycle to school every day', 2, { move: 4, fit: 1 }),
    C('Wheelies for the colony', 1, { move: 1, calm: 1 }, [{ in: 1, fx: { move: -2 }, m: 'scraped' }]),
    C('Sunday rides with Papa or Mummy', 2, { move: 3, bnd: 1 })], { fact: 'pa_kids' }),
  E('gamelevel', '🎮', 's', null, 'Just one more level…', 'It is 10:40 p.m. The boss fight is 90% done.', [
    C('Save the game and sleep', 1, { sleep: 2, slp: -1 }),
    C('Play till late', 1, { calm: 1, slp: 2, scr: 2 }, [{ in: 1, fx: { at: -1 }, m: 'sleepyclass' }]),
    C('Play with sibling, then stop', 1, { calm: 1, bnd: 1 })], { fact: 'sleepteen' }),
  E('maggi', '🍜', 'c', null, '2 a.m. Maggi council', 'Five friends, one kettle, deep conversations about the meaning of life.', [
    C('Join in and laugh till late', 1, { calm: 2, bnd: 1, slp: 2, jnk: 1 }),
    C('Go to bed', 1, { sleep: 2, slp: -1 }),
    C('Fruit bowl, leave by 12:30', 2, { food: 1, calm: 1, bnd: 1 })]),
  E('internship', '📄', 'c', null, 'Unpaid internship "opportunity"', 'Requires passion, 60 hours a week and your own laptop.', [
    C('Accept: the CV will glow', 2, { str: 3, slp: 2 }, [{ in: 2, fx: { str: 2, calm: -3 }, m: 'burnoutwhisper' }]),
    C('Negotiate part-time', 2, { calm: 1, str: -0.5 }),
    C('Decline; build a project you love', 2, { calm: 3 })], { fact: 'burnout' }),
  E('fest', '🎸', 'c', [0, 1, 9], 'College fest: volunteer?', 'The fest needs an organiser. Free T-shirt included. Sleep not included.', [
    C('Organise it', 3, { calm: 2, bnd: 2, slp: 2 }),
    C('Attend the evenings only', 1, { calm: 2, bnd: 1 }),
    C('Study in the empty library', 2, { calm: 1, str: -0.5 })]),
  E('heatwave', '🌡️', 'sca', [4, 5], 'Heatwave: 44°C', 'Even the pigeons are working from home.', [
    C('Walk at sunrise, nimbu paani after', 2, { move: 2, food: 1, fit: 1 }),
    C('AC and series all day', 1, { calm: 1, move: -1, scr: 1 }),
    C('Afternoon rest, evening play', 1, { slp: -1, move: 1, calm: 1 })], { fact: 'nin_water' }),
  E('navratri', '💃', 'sca', [8, 9], 'Navratri garba nights', 'Nine nights of dandiya. Your calves have filed a complaint.', [
    C('Dance every single night', 3, { move: 4, calm: 2, slp: 2 }),
    C('Two nights, full energy', 2, { move: 3, calm: 2 }),
    C('Simple festival meals, prayers', 2, { calm: 2, food: 1, bnd: 1 })]),
  E('dadi', '🫙', 'ca', [10, 11, 0], 'Dadi\'s Sunday oil massage', 'She has warmed the mustard oil. Resistance is futile.', [
    C('Accept champi, warm bath', 1, { habit: 2, slp: -1, bnd: 1 }),
    C('Too busy this week', 0, {}),
    C('Foot massage for Dadi', 2, { bnd: 2, calm: 2 })], { fact: 'dinacharya' }),
  E('traffic', '🚗', 'a', null, '90 minutes stuck in traffic', 'Your inner pitta is fuming. Horns counted: 1,247.', [
    C('Audiobook or podcast', 1, { calm: 1, str: -1 }),
    C('Fume and honk back', 0, { str: 2 }),
    C('Call your parents', 1, { bnd: 1.5, calm: 1 })]),
  E('promotion', '🎉', 'a', null, 'Promotion party!', 'Your manager is singing Kishore Kumar. Badly. Beautifully.', [
    C('Celebrate, leave at a sensible hour', 2, { calm: 2, bnd: 1 }),
    C('Last one standing', 3, { calm: 2, slp: 3, jnk: 2 }, [{ in: 1, fx: { en: -2 }, m: 'partycrash' }]),
    C('Skip it, go home and rest', 0, { slp: -1, bnd: -1 })]),
  E('dosha', '🌀', 'ca', null, '"Find your dosha!"', 'Result: you are 40% vata, 35% pitta and 25% chaos.', [
    C('Laugh, close the app', 1, { scr: -1, calm: 1 }),
    C('Take 12 more online quizzes', 1, { scr: 2 }),
    C('Read up on dinacharya', 2, { habit: 2, calm: 1 })], { fact: 'tm' }),
  E('resolution', '🎯', 'ca', [0], 'January: the gym membership', 'You paid for 12 months. Statistically, you will go in January.', [
    C('Start small: three walks a week', 2, { move: 3, fit: 1 }),
    C('Two hours every day, starting now!', 4, { move: 5, fit: 1 }, [{ in: 2, fx: { move: -4, calm: -1 }, m: 'quitgym' }]),
    C('Find an exercise buddy', 2, { move: 3, bnd: 1, fit: 1 })], { fact: 'pa_adult' }),
  E('relatives', '🧳', 'sca', null, 'Relatives arrive for "two days"', 'It has been nine days. Masi has reorganised your kitchen.', [
    C('Host warmly and cook together', 3, { bnd: 2, calm: 1, food: 1 }),
    C('Hide at work or the library', 1, { bnd: -2, str: 1 }),
    C('Plan an outing all together', 3, { bnd: 1.5, calm: 2, move: 1 })]),
  E('gurpurab', '🙏', 'sca', [10], 'Gurpurab langar seva', 'Volunteers are needed at the langar, and the kada prasad queue is long.', [
    C('Do seva for a few hours', 3, { calm: 4, bnd: 1.5 }),
    C('Enjoy langar with the family', 1, { calm: 2, bnd: 1 }),
    C('Skip it this year', 0, {})]),
  E('eid', '🌙', 'sca', null, 'Eid sevaiyan invite', 'Your friend\'s ammi says "just one more plate" for the fourth time.', [
    C('Visit and celebrate', 1, { bnd: 2, calm: 1, jnk: 1 }),
    C('Send wishes on WhatsApp', 0, { bnd: 0.5 }),
    C('Go early, help cook', 3, { bnd: 2.5, calm: 2, food: 1 })]),
  E('christmas', '🎄', 'sca', [11], 'Secret Santa', 'You drew the one person whose name you can never remember.', [
    C('Handmade gift and a card', 2, { bnd: 1.5, calm: 2 }),
    C('Panic-buy a mug', 0, {}),
    C('Join the carol singing too', 2, { bnd: 1, calm: 3 })]),
  E('worknight', '🌙', 'ca', null, 'Laptop in bed, 11:45 p.m.', 'You told yourself "just one email". That was 47 minutes ago.', [
    C('Close it. Tomorrow-you will handle it', 1, { sleep: 2, slp: -1, str: -1 }),
    C('Finish everything now', 2, { slp: 2, str: 1, scr: 1 }),
    C('3-line plan, then sleep', 1, { calm: 1, sleep: 1, str: -1 })], { fact: 'sleepadult' }),
  // v5: habits and prevention cards
  E('vape', '🚭', 'sc', null, 'Someone offers a vape', 'It smells like mango candy. "Just one puff," they say.', [
    C('"No thanks," and walk away', 1, { habit: 4, str: -0.5 }),
    C('Try once to fit in', 0, { habit: -4, str: 1 }, [{ in: 1, fx: { habit: -2, str: 1 }, m: 'nicotinepull' }]),
    C('Say no, tell a trusted adult', 2, { habit: 4, care: 1, bnd: 1 })], { fact: 'tobacco' }),
  E('drinks', '🥤', 'ca', null, 'Party: "Just one more drink?"', 'The host keeps pouring. The ride home is a mystery.', [
    C('Soft drinks, dance more', 1, { habit: 2, move: 2, calm: 1 }),
    C('Keep up with the group', 0, { calm: 1, habit: -3, slp: 2 }, [{ in: 1, fx: { en: -2 }, m: 'hangover' }]),
    C('Leave early with a friend', 1, { habit: 2, sleep: 1, bnd: 1 })], { fact: 'alcohol' }),
  E('toffee', '🍬', 's', null, 'The toffee jar', 'It is calling your name. Your wobbly tooth is calling for help.', [
    C('One toffee, then brush', 1, { habit: 2, hyg: 1 }),
    C('Five toffees, no brushing', 0, { jnk: 2, habit: -2 }),
    C('Ask for a dentist visit', 2, { care: 5 })], { fact: 'oral' }),
  E('helmet', '⛑️', 'sca', null, 'Quick ride to the market', 'It is only two minutes away. The helmet is "somewhere".', [
    C('Find the helmet first', 1, { care: 3, habit: 1 }),
    C('Go without it, just this once', 0, { str: 0.5 }),
    C('Walk there instead', 2, { move: 3, care: 1 })]),
  E('whd', '🌍', 'sca', [3], 'World Health Day, 7 April', 'There is a health fair with eye, dental and BP check stalls.', [
    C('Visit the check stalls', 2, { care: 6, chk: 1 }),
    C('Just grab the free samples', 0, { jnk: 1 }),
    C('Take a family member along', 3, { care: 6, chk: 1, bnd: 1 })], { fact: 'whd', day: 1 }),
  E('notobacco', '🚭', 'sca', [4], 'World No Tobacco Day, 31 May', 'Everyone is making posters. An uncle still smokes on the balcony.', [
    C('Make a poster together', 1, { habit: 2, bnd: 1 }),
    C('Ignore it', 0, {}),
    C('Suggest a smoke-free home pledge', 2, { habit: 3, care: 1, bnd: 1 })], { fact: 'wntd', day: 1 }),
  E('mhday', '💚', 'sca', [9], 'World Mental Health Day, 10 Oct', 'A talk today: "It\'s okay to not be okay."', [
    C('Join the breathing session', 1, { calm: 3, str: -1.5 }),
    C('Skip it, too busy', 0, { str: 0.5 }),
    C('Check in on a friend after', 2, { calm: 2, bnd: 1.5 })], { fact: 'wmhd', day: 1 }),
  E('diabday', '🔵', 'ca', [10], 'World Diabetes Day, 14 Nov', 'The canteen swapped samosas for sprouts chaat for a day. Outrage.', [
    C('Try the chaat, take a walk', 2, { food: 2, move: 2 }),
    C('Sneak out for samosas', 1, { calm: 1, jnk: 2 }),
    C('Ask a doctor which check-ups suit you', 2, { care: 6, chk: 1 })], { fact: 'wdd', day: 1 }),
];

/* adult-mode curveballs: they change this week's pool (game rules) */
OYH.CURVEBALLS = [
  { id: 'maid', e: '🧺', pool: -1, fx: { str: 1 }, text: 'House help is on leave: chores eat 1 extra ⚡ energy.' },
  { id: 'powercut', e: '🕯️', pool: 0, fx: { slp: -1, scr: -1 }, text: 'Power cut all evening: forced early night, no screens.' },
  { id: 'ptm', e: '🏫', pool: -1, fx: { bnd: 1 }, text: 'Parent-teacher meeting: 1 ⚡ energy booked, a little family time.' },
  { id: 'guests', e: '🚪', pool: -1, fx: { bnd: 1, jnk: 1 }, text: 'Surprise guests: 1 ⚡ energy for hosting, extra snacks.' },
  { id: 'audit', e: '📊', pool: -1, fx: { str: 1 }, text: 'Quarter-end audit: work takes 1 ⚡ energy.' },
  { id: 'bonus', e: '🎁', pool: 1, fx: { calm: 1 }, text: 'A calm, meeting-free week: +1 ⚡ energy.' },
];

/* delayed-consequence messages (game rules) */
OYH.LATER = {
  sugarcrash: '🍬 The mithai marathon caught up with you: sluggish week, 1 less Energy.',
  weddinghangover: '💤 Post-wedding recovery mode: 1 less Energy.',
  familyremembers: '👀 The family remembers you skipped the wedding. Awkward lunch.',
  focuscrash: '😵 The all-nighter bill arrived: Focus dipped, 1 less ⚡ energy.',
  backache: '🦴 Late nights at the laptop: your back has opinions now.',
  samosacreep: '🥟 The daily samosa habit is showing: energy sags a little.',
  caughtcold: '🤒 Shared chips, shared germs. You caught a cold.',
  friendreturns: '🤝 The friend you listened to shows up when you need them. Stress eases.',
  earlycatch: '✅ The check-up caught something early and simple to manage. Relief all round.',
  worry: '😟 Papa\'s BP is on your mind all week.',
  hungry: '🥪 Skipped lunch, cranky afternoon: 1 less Energy.',
  teacher: '📒 The teacher noticed the missing homework.',
  scraped: '🩹 One wheelie too many: scraped knee.',
  sleepyclass: '🥱 Yawning through first period: Focus dips.',
  burnoutwhisper: '🔥 The 60-hour weeks are wearing thin. Joy and calm are slipping.',
  partycrash: '😴 The party was great. The next week, less so: 2 less Energy.',
  quitgym: '🏳️ Two hours a day was too much: sore, fed up, quit.',
  injury: '🤕 Hard training on little sleep: a minor strain slows you down.',
  sick: '🤒 Low immunity caught up with you: a cold slows the week.',
  checkup: '🩺 Your check-up gave peace of mind and a clear baseline.',
  nicotinepull: '🚭 "Just once" keeps coming back as a craving. Nicotine is built to hook you.',
  hangover: '🥴 Last week\'s party is still here: 2 less Energy.',
};

/* ---------- REAL FACTS: "Did you know" notes, each with its named source (kept separate from the rules above) ---------- */
const F = (id, tag, modes, text, src, url, kind) => ({ id, tag, modes, text, src, url, kind: kind || 'fact' });
OYH.FACTS = [
  F('pa_adult', 'move', 'ca', 'WHO recommends at least 150–300 minutes of moderate-to-vigorous aerobic activity per week for all adults.', 'WHO Guidelines on physical activity and sedentary behaviour (2020)', 'https://www.who.int/news/item/25-11-2020-every-move-counts-towards-better-health-says-who'),
  F('pa_kids', 'move', 'sc', 'For children and teens, WHO recommends an average of 60 minutes of moderate-to-vigorous physical activity per day.', 'WHO Guidelines on physical activity and sedentary behaviour (2020)', 'https://www.who.int/news/item/25-11-2020-every-move-counts-towards-better-health-says-who'),
  F('inactive', 'move', 'sca', 'People who are insufficiently active have a 20% to 30% higher risk of death than people who are sufficiently active.', 'WHO fact sheet: Physical activity', 'https://www.who.int/news-room/fact-sheets/detail/physical-activity'),
  F('teens_inactive', 'move', 'sc', 'Worldwide, 81% of adolescents aged 11–17 do not meet WHO\'s physical activity recommendations.', 'WHO fact sheet: Physical activity', 'https://www.who.int/news-room/fact-sheets/detail/physical-activity'),
  F('sitting', 'move', 'sca', 'WHO says any amount of physical activity is better than none, all movement counts, and everyone should limit time spent sitting.', 'WHO fact sheet: Physical activity', 'https://www.who.int/news-room/fact-sheets/detail/physical-activity'),
  F('sugar', 'food', 'sca', 'WHO advises keeping free sugars below 10% of daily energy: about 50 g, or 12 level teaspoons, on a 2000-calorie day. Below 5% may bring extra benefits.', 'WHO fact sheet: Healthy diet', 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet'),
  F('salt', 'food', 'ca', 'WHO recommends adults eat less than 5 g of salt a day: just under a teaspoon.', 'WHO fact sheet: Sodium reduction', 'https://www.who.int/news-room/fact-sheets/detail/sodium-reduction'),
  F('fruitveg', 'food', 'sca', 'WHO says everyone older than 10 should aim for at least 400 g of fruit and vegetables a day.', 'WHO fact sheet: Healthy diet', 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet'),
  F('nin_plate', 'food', 'sca', 'ICMR-NIN\'s "My Plate for the Day" fills about half the daily plate with vegetables, greens, fruits, roots and tubers. The rest is mainly cereals and millets, then pulses, nuts and milk or curd.', 'ICMR-NIN Dietary Guidelines for Indians (2024)', 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf'),
  F('nin_burden', 'food', 'ca', 'ICMR-NIN estimates that 56.4% of India\'s total disease burden is due to unhealthy diets.', 'ICMR-NIN Dietary Guidelines for Indians (2024)', 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf'),
  F('nin_upf', 'food', 'sca', 'ICMR-NIN advises minimising ultra-processed and high fat, sugar and salt (HFSS) foods, and treats more than 25 g of sugar a day (on a 2000 kcal diet) as "high".', 'ICMR-NIN Dietary Guidelines for Indians (2024)', 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf'),
  F('spices', 'food', 'sca', 'ICMR-NIN notes that spices like turmeric, cumin, ginger, garlic, cinnamon, pepper and cloves are rich in antioxidants and can be part of a balanced diet.', 'ICMR-NIN Dietary Guidelines for Indians (2024)', 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf'),
  F('sleepadult', 'sleep', 'ca', 'The American Academy of Sleep Medicine and Sleep Research Society recommend that adults sleep 7 or more hours per night.', 'AASM & Sleep Research Society consensus (2015)', 'https://aasm.org/seven-or-more-hours-of-sleep-per-night-a-health-necessity-for-adults/'),
  F('sleepteen', 'sleep', 'sc', 'Teenagers aged 13–18 should regularly sleep 8 to 10 hours per 24 hours; children aged 6–12 need 9 to 12 hours.', 'American Academy of Sleep Medicine, pediatric consensus (2016)', 'https://aasm.org/recharge-with-sleep-pediatric-sleep-recommendations-promoting-optimal-health/'),
  F('sleeplearn', 'sleep', 'sc', 'Regularly getting the recommended sleep is linked with better attention, behaviour, learning, memory and emotional regulation in children and teens.', 'American Academy of Sleep Medicine, pediatric consensus (2016)', 'https://aasm.org/recharge-with-sleep-pediatric-sleep-recommendations-promoting-optimal-health/'),
  F('hand', 'habit', 'sca', 'WHO\'s handwashing technique with soap and water takes 40–60 seconds; an alcohol-based hand rub takes 20–30 seconds.', 'WHO: Hand hygiene, why, how & when', 'https://www.who.int/docs/default-source/patient-safety/how-to-handwash-poster.pdf'),
  F('oral', 'habit', 'sca', 'WHO estimates oral diseases affect nearly 3.7 billion people. Free sugars, too little fluoride and not removing plaque by brushing all drive tooth decay.', 'WHO fact sheet: Oral health', 'https://www.who.int/news-room/fact-sheets/detail/oral-health'),
  F('htn', 'care', 'ca', 'An estimated 1.4 billion adults aged 30–79 have high blood pressure, and about 44% don\'t know it. People may feel no symptoms; the only way to know is to get it checked.', 'WHO fact sheet: Hypertension', 'https://www.who.int/news-room/fact-sheets/detail/hypertension'),
  F('longhours', 'calm', 'ca', 'WHO and ILO estimate that working 55 or more hours a week is linked to a 35% higher risk of stroke and a 17% higher risk of dying from heart disease, compared with 35–40 hours.', 'WHO & ILO (2021)', 'https://www.who.int/news/item/17-05-2021-long-working-hours-increasing-deaths-from-heart-disease-and-stroke-who-ilo'),
  F('burnout', 'calm', 'ca', 'In ICD-11, WHO describes burn-out as an occupational phenomenon resulting from chronic workplace stress that has not been successfully managed. It is not classified as a medical condition.', 'WHO (2019)', 'https://www.who.int/news/item/28-05-2019-burn-out-an-occupational-phenomenon-international-classification-of-diseases'),
  F('lonely', 'calm', 'sca', 'WHO\'s Commission on Social Connection reports that 1 in 6 people worldwide is affected by loneliness, which is linked to an estimated 871,000 deaths a year.', 'WHO Commission on Social Connection (2025)', 'https://www.who.int/news/item/30-06-2025-social-connection-linked-to-improved-heath-and-reduced-risk-of-early-death'),
  F('connect', 'calm', 'sca', 'WHO suggests simple everyday steps against loneliness: reach out to a friend, put your phone away to be fully present, greet a neighbour, join a group or volunteer.', 'WHO Commission on Social Connection (2025)', 'https://www.who.int/news/item/30-06-2025-social-connection-linked-to-improved-heath-and-reduced-risk-of-early-death'),
  F('teen_mh', 'calm', 'sc', 'Globally, one in seven 10–19-year-olds experiences a mental disorder. Healthy sleep, regular exercise and learning to manage emotions all support mental well-being.', 'WHO fact sheet: Adolescent mental health', 'https://www.who.int/news-room/fact-sheets/detail/adolescent-mental-health'),
  F('nature', 'calm', 'sca', 'In a study of nearly 20,000 people in England, those who spent at least 120 minutes a week in nature were more likely to report good health and well-being. It shows a link, not proof of cause.', 'White et al., Scientific Reports (2019)', 'https://www.nature.com/articles/s41598-019-44097-3'),
  F('yoga', 'calm', 'sca', 'Studies suggest yoga may help with stress management, mental and emotional health, sleep and balance. For many conditions, the evidence is still limited.', 'US NCCIH: Yoga, effectiveness and safety', 'https://www.nccih.nih.gov/health/yoga-effectiveness-and-safety'),
  F('idy', 'calm', 'sca', 'On 11 December 2014 the United Nations proclaimed 21 June as the International Day of Yoga (resolution 69/131).', 'United Nations: International Day of Yoga', 'https://www.un.org/en/observances/yoga-day'),
  F('tm', 'habit', 'ca', 'In 2025 WHO adopted a Global Traditional Medicine Strategy (2025–2034) to strengthen the evidence, safety and regulation of traditional medicine. 170 of WHO\'s 194 Member States report its use.', 'WHO: Traditional medicine Q&A; WHA78 (2025)', 'https://www.who.int/news-room/questions-and-answers/item/traditional-medicine', 'trad'),
  F('dinacharya', 'habit', 'sca', 'Ayurveda\'s dinacharya (daily routine), as described by CCRAS under India\'s Ministry of Ayush, includes waking early, drinking lukewarm water, cleaning the mouth, oil massage (abhyanga), exercise and regular sleep. It is a traditional wellness routine, not a treatment.', 'CCRAS, Ministry of Ayush: Dinacharya (daily regimen)', 'https://ccras.nic.in/dincharya-daily-regimen/', 'trad'),
  F('ritucharya', 'food', 'sca', 'Ayurveda\'s ritucharya adapts food and routine to the seasons. For the rainy season, CCRAS (Ministry of Ayush) guidance favours warm, easily digestible food.', 'CCRAS, Ministry of Ayush: Ayurveda-based diet & lifestyle guidelines', 'https://ccras.nic.in/wp-content/uploads/2024/06/CCRAS-Cardiac-Disorders.pdf', 'trad'),
  F('turmeric', 'habit', 'sca', 'Haldi is a much-loved kitchen spice. NCCIH says there isn\'t enough evidence to conclude that turmeric or curcumin helps any health condition, and some concentrated curcumin supplements have been linked to liver damage.', 'US NCCIH: Turmeric', 'https://www.nccih.nih.gov/health/turmeric', 'trad'),
  F('interact', 'habit', 'sca', 'Herbs and medicines can interact in harmful ways. If you take any medicine, talk to your doctor or a qualified practitioner before using herbal products.', 'US NCCIH: Turmeric; Ginger', 'https://www.nccih.nih.gov/health/turmeric', 'trad'),
  F('metals', 'habit', 'a', 'NCCIH reports that some Ayurvedic preparations have been found to contain lead, mercury or arsenic. Use licensed products and consult a qualified practitioner.', 'US NCCIH: Ayurvedic medicine', 'https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth', 'trad'),
  F('ginger', 'habit', 'a', 'Research suggests ginger may help with nausea and vomiting in pregnancy; for many other uses the evidence is uncertain.', 'US NCCIH: Ginger', 'https://www.nccih.nih.gov/health/ginger', 'trad'),

  // v5 additions (checked 26 Oct 2026)
  F('fibre', 'food', 'sca', 'WHO says everyone older than 10 should aim for at least 25 g of naturally occurring dietary fibre a day, with carbohydrates coming mainly from whole grains, vegetables, fruits and pulses.', 'WHO fact sheet: Healthy diet', 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet'),
  F('nin_water', 'food', 'sca', 'ICMR-NIN says a normal healthy person needs about eight glasses (about two litres) of water a day, including beverages, and more in very hot weather or during vigorous activity.', 'ICMR-NIN Dietary Guidelines for Indians (2024), Guideline 14', 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf'),
  F('nin_busy', 'move', 'sca', 'ICMR-NIN tips for a busy day: stand up every half hour, walk for 5–10 minutes every few hours, take phone calls while walking and use the stairs.', 'ICMR-NIN Dietary Guidelines for Indians (2024), Guideline 10', 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf'),
  F('nin_kids_pa', 'move', 'sc', 'ICMR-NIN advises at least 60 minutes a day of moderate-to-vigorous physical activity for children and adolescents.', 'ICMR-NIN Dietary Guidelines for Indians (2024), Guideline 10', 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf'),
  F('muscle', 'move', 'sca', 'WHO says muscle-strengthening activity benefits everyone, and that any amount of physical activity is better than none.', 'WHO fact sheet: Physical activity', 'https://www.who.int/news-room/fact-sheets/detail/physical-activity'),
  F('sleep_habits', 'sleep', 'sca', 'WHO\'s tips for better sleep: keep regular bed and wake-up times, keep the sleeping area quiet and dark, and limit electronic devices before sleeping.', 'WHO Q&A: Stress (2026)', 'https://www.who.int/news-room/questions-and-answers/item/stress'),
  F('move_sleep', 'sleep', 'sca', 'WHO notes that being physically active during the day can help you fall asleep more easily at night.', 'WHO Q&A: Stress (2026)', 'https://www.who.int/news-room/questions-and-answers/item/stress'),
  F('stress_what', 'calm', 'sca', 'WHO explains that a little stress is normal and can help us perform daily activities; too much stress can cause problems, and learning to cope helps.', 'WHO Q&A: Stress (2026)', 'https://www.who.int/news-room/questions-and-answers/item/stress'),
  F('stress_tips', 'calm', 'sca', 'WHO\'s everyday ways to cope with stress include keeping a daily routine, getting enough sleep, connecting with family and friends, eating healthily and exercising regularly.', 'WHO Q&A: Stress (2026)', 'https://www.who.int/news-room/questions-and-answers/item/stress'),
  F('tobacco', 'habit', 'sca', 'WHO says all forms of tobacco use are harmful and there is no safe level of exposure. Nicotine is highly addictive and especially harmful for children, teens and young adults, whose brains are still developing.', 'WHO fact sheet: Tobacco', 'https://www.who.int/news-room/fact-sheets/detail/tobacco'),
  F('tobacco_deaths', 'habit', 'ca', 'WHO estimates tobacco kills more than 7 million people a year, including over 1.6 million non-smokers exposed to second-hand smoke.', 'WHO fact sheet: Tobacco', 'https://www.who.int/news-room/fact-sheets/detail/tobacco'),
  F('alcohol', 'habit', 'ca', 'WHO describes alcohol as a toxic, psychoactive substance that can cause dependence. Even low levels of drinking carry some health risk; WHO estimates 2.6 million deaths were caused by alcohol in 2019.', 'WHO fact sheet: Alcohol', 'https://www.who.int/news-room/fact-sheets/detail/alcohol'),
  F('diabetes_prev', 'care', 'ca', 'WHO says a healthy diet, regular physical activity, maintaining a normal body weight and avoiding tobacco can prevent or delay type 2 diabetes.', 'WHO fact sheet: Diabetes', 'https://www.who.int/news-room/fact-sheets/detail/diabetes'),
  F('vacc', 'care', 'sca', 'WHO calls immunization one of the most successful public health interventions. In 2025, about 85% of infants worldwide received all three doses of the DTP (diphtheria, tetanus, pertussis) vaccine.', 'WHO fact sheet: Immunization coverage', 'https://www.who.int/news-room/fact-sheets/detail/immunization-coverage'),
  F('whd', 'care', 'sca', 'World Health Day is marked every year on 7 April, the anniversary of WHO\'s founding in 1948.', 'WHO: World Health Day', 'https://www.who.int/campaigns/world-health-day', 'day'),
  F('wntd', 'habit', 'sca', 'World No Tobacco Day is marked every year on 31 May to inform people about the dangers of tobacco use.', 'WHO: World No Tobacco Day', 'https://www.who.int/campaigns/world-no-tobacco-day', 'day'),
  F('wmhd', 'calm', 'sca', 'World Mental Health Day is marked every year on 10 October to raise awareness of mental health issues around the world.', 'WHO: World Mental Health Day', 'https://www.who.int/campaigns/world-mental-health-day', 'day'),
  F('wdd', 'care', 'ca', 'World Diabetes Day, 14 November, was established in 1991 by the International Diabetes Federation with support from WHO, and became an official UN day in 2006.', 'WHO: World Diabetes Day', 'https://www.who.int/campaigns/world-diabetes-day', 'day'),
];
// which fact a habit points to when it was the week's main move
OYH.HABIT_FACT = {
  sleep: ['sleepadult', 'sleepteen'], routine: ['sleep_habits'], winddown: ['sleep_habits', 'move_sleep'],
  walk: ['pa_adult', 'pa_kids', 'nin_kids_pa'], sport: ['inactive', 'teens_inactive'], active: ['nin_busy', 'sitting'], strength: ['muscle'],
  thali: ['nin_plate', 'fruitveg'], grains: ['fibre'], fruit: ['fruitveg', 'nin_upf'], seasonal: ['ritucharya', 'spices'], mindful: ['nin_water', 'nin_upf'],
  yoga: ['yoga', 'idy'], quiet: ['stress_what', 'teen_mh'], gratitude: ['stress_what'], family: ['connect', 'lonely'], friend: ['lonely', 'connect'],
  help: ['connect'], hangout: ['connect'], nature: ['nature'], play: ['stress_tips', 'teen_mh'], read: ['stress_tips'], plan: ['stress_tips'], boundary: ['burnout', 'longhours'],
  hygiene: ['hand', 'oral'], curfew: ['sleep_habits', 'sleepteen'], screens: ['sitting'], nothanks: ['tobacco', 'alcohol', 'tobacco_deaths'],
  morning: ['dinacharya'], abhyanga: ['dinacharya'], herbs: ['turmeric', 'interact', 'spices'],
  checkup: ['htn', 'diabetes_prev'], dental: ['oral'], bpcheck: ['htn'], bpfamily: ['htn'], vaccine: ['vacc'], healthq: ['htn'], eyes: ['sitting'],
};

/* ---------- quizzes (School: 2 options with a hint; College: 3 options). Answers come from the facts above ---------- */
OYH.QUIZ = [
  { id: 'q_pa_kids', modes: 'sc', q: 'WHO recommends how much daily activity for children and teens, on average?', o: ['60 minutes', '15 minutes', '3 hours'], a: 0, fact: 'pa_kids', hint: 'About one football match half… plus a bit.' },
  { id: 'q_sleep_teen', modes: 'sc', q: 'How much sleep do teenagers (13–18) need regularly?', o: ['8–10 hours', '5–6 hours', '12–14 hours'], a: 0, fact: 'sleepteen', hint: 'More than most adults.' },
  { id: 'q_hand', modes: 'sc', q: 'A proper WHO-style handwash with soap and water takes about…', o: ['40–60 seconds', '5 seconds', '5 minutes'], a: 0, fact: 'hand', hint: 'Longer than you think!' },
  { id: 'q_fruitveg', modes: 'sc', q: 'WHO: people over 10 should aim for at least how much fruit and veg a day?', o: ['400 g', '50 g', '2 kg'], a: 0, fact: 'fruitveg', hint: 'Roughly five handfuls.' },
  { id: 'q_plate', modes: 'sc', q: 'In ICMR-NIN\'s "My Plate for the Day", about how much of the plate is vegetables, greens and fruits?', o: ['About half', 'A tenth', 'None'], a: 0, fact: 'nin_plate', hint: 'Think of a colourful plate.' },
  { id: 'q_water', modes: 'sc', q: 'ICMR-NIN: about how much water does a healthy person need a day, including drinks?', o: ['About 2 litres (8 glasses)', 'Half a glass', '10 litres'], a: 0, fact: 'nin_water', hint: 'Eight glasses.' },
  { id: 'q_tobacco', modes: 'sc', q: 'According to WHO, what is a safe level of tobacco use?', o: ['There is no safe level', 'One a day', 'Only at weekends'], a: 0, fact: 'tobacco', hint: 'All forms are harmful.' },
  { id: 'q_sleephab', modes: 'sc', q: 'Which of these is one of WHO\'s good-sleep habits?', o: ['Regular bed and wake-up times', 'Phone in bed till late', 'A bright, noisy room'], a: 0, fact: 'sleep_habits', hint: 'Same time, every day.' },
  { id: 'q_pa_adult', modes: 'c', q: 'WHO\'s weekly aerobic activity recommendation for adults is…', o: ['150–300 minutes', '30–60 minutes', '600–900 minutes'], a: 0, fact: 'pa_adult' },
  { id: 'q_sugar', modes: 'c', q: 'WHO advises keeping free sugars below what share of daily energy?', o: ['10%', '30%', '50%'], a: 0, fact: 'sugar' },
  { id: 'q_lonely', modes: 'c', q: 'According to WHO\'s 2025 report, how many people worldwide are affected by loneliness?', o: ['1 in 6', '1 in 100', '1 in 2'], a: 0, fact: 'lonely' },
  { id: 'q_burnout', modes: 'c', q: 'How does WHO\'s ICD-11 describe burn-out?', o: ['An occupational phenomenon', 'An infectious disease', 'A vitamin deficiency'], a: 0, fact: 'burnout' },
  { id: 'q_turmeric', modes: 'c', q: 'What does the evidence say about turmeric curing diseases?', o: ['Not enough evidence to conclude it helps any condition', 'Proven cure for colds', 'Replaces all medicines'], a: 0, fact: 'turmeric' },
  { id: 'q_bp', modes: 'c', q: 'High blood pressure often has no symptoms. How do you find out?', o: ['Get it checked', 'You always feel it', 'Guess from your age'], a: 0, fact: 'htn' },
  { id: 'q_stress', modes: 'c', q: 'What does WHO say about a little stress?', o: ['It is normal and can help with daily tasks', 'It is always harmful', 'Only adults feel it'], a: 0, fact: 'stress_what' },
  { id: 'q_fibre', modes: 'c', q: 'WHO: people over 10 should aim for at least how much dietary fibre a day?', o: ['25 g', '2 g', '250 g'], a: 0, fact: 'fibre' },
];

/* end-of-run text (game) */
OYH.TITLES = [
  [90, '🌳', 'Banyan of balance'], [80, '🌻', 'Sunflower in full bloom'], [70, '🪷', 'Lotus on a steady pond'],
  [60, '☕', 'Chai-powered optimist'], [45, '🌱', 'Sprouting, keep watering'], [0, '🔋', 'Running on fumes (this time)'],
];
OYH.ARCH = { food: 'Balanced-plate chef', move: 'Natural mover', sleep: 'Sleep champion', calm: 'Calm connector', habit: 'Habit builder', care: 'Prevention pro', balanced: 'All-rounder' };
OYH.TIPS = {
  food: 'Nutrition could use some love. A home-cooked thali, fruit as a snack or whole grains a few times a week are small, steady steps.',
  move: 'Movement dipped. Short walks, stairs and active breaks all count; every bit adds up.',
  sleep: 'Sleep was short this run. Regular bed and wake-up times and a phone-free bedroom were the biggest levers in the game.',
  calm: 'Stress management ran low. Friends, family, play, quiet time and planning ahead all eased stress in the game.',
  habit: 'Healthy habits slipped. Hygiene basics, screen limits and a friendly "no thanks" to tobacco and alcohol are quick wins.',
  care: 'Preventive check-ups were missed. In real life, ask a doctor which check-ups and vaccines suit you or your family.',
  slp: 'Sleep debt built up. A steady "early to bed" routine and a phone-free bedroom were the biggest levers in this game.',
  str: 'Stress stayed high. In the game, family rituals, quiet time, yoga and logging off all eased it.',
  jnk: 'Convenience food piled up. Home-cooked, seasonal food lowered the junk load fastest.',
  scr: 'Late-night screens cost you Focus. Try the screen curfew habit next time.',
};
OYH.HELPED = {
  sleep: 'Early nights kept your energy and focus up.', routine: 'Regular sleep times steadied your week.', winddown: 'A calm wind-down made sleep easier.',
  walk: 'Daily movement quietly built your fitness base.', sport: 'Sport built strength and burned off stress.', active: 'Active breaks kept you from sitting too long.', strength: 'Strength work made your muscles count too.',
  thali: 'Home-cooked thalis kept the junk load low.', grains: 'Whole grains and millets kept you going.', fruit: 'Fruit snacks pushed out packet snacks.',
  seasonal: 'Seasonal, local food fitted the ritu and fed your Nutrition pillar.', mindful: 'Mindful eating and water helped tame the junk load.',
  yoga: 'Yoga and pranayama calmed stress and kept you supple.', quiet: 'Quiet time gave you calm and resilience.', gratitude: 'Gratitude notes lifted your mood.',
  family: 'Family rituals built a buffer against stress.', friend: 'Friendships kept your mood up.', help: 'Helping others gave meaning to your weeks.',
  nature: 'Nature time refreshed body and mind.', play: 'Play and hobbies kept joy alive.', hangout: 'Laughter with friends lifted your mood.',
  read: 'Reading and puzzles kept your mind playful.', plan: 'Planning ahead took the panic out of busy weeks.', boundary: 'Logging off on time protected your evenings.', series: 'Movie nights were a nice treat.',
  hygiene: 'Hygiene basics protected your immunity.', curfew: 'The screen curfew protected your sleep.', screens: 'Screen limits gave you time back.',
  nothanks: 'Saying "no thanks" kept you tobacco- and alcohol-free.', morning: 'Your dinacharya morning routine set up each day.', abhyanga: 'Your dinacharya ritual helped you unwind.', herbs: 'A cosy kitchen-herb ritual helped you wind down.',
  checkup: 'A preventive check-up gave you peace of mind.', dental: 'The dental check-up looked after your teeth.', bpcheck: 'A blood pressure check gave you a clear baseline.', bpfamily: 'You got your family thinking about BP checks.',
  vaccine: 'Checking the vaccine card kept protection on track.', safety: 'Helmet and seatbelt habits kept you safe.', healthq: 'Your questions list made doctor visits easier.', eyes: 'Eye-rest breaks eased long screen days.',
};

/* ---------- v5 long-term systems (all game rules) ---------- */
OYH.RULES = {
  balancedPillars: 3,          // a "balanced week" covers at least this many of the 5 daily pillars
  shieldEvery: 3, shieldMax: 2, // every 3 balanced weeks earns a streak shield
  rootWeeks: 3,                // a pillar covered 3+ weeks running becomes "rooted": its habits cost 1 less ⚡, it decays at half speed
  rootPerEnergy: 2, rootEnergyMax: 3, // every 2 rooted pillars add +1 ⚡ to the weekly pool (max +3)
};

/* chain reactions: combos inside one week. need = pillars (or habit ids with h:) all chosen this week. fx are game points. */
OYH.CHAINS = [
  { id: 'movesleep', nodes: ['🏃', '😴'], need: ['move', 'sleep'], fx: { slp: -1, sleep: 1 }, text: 'Active day → easier sleep', fact: 'move_sleep' },
  { id: 'movecalm', nodes: ['🏃', '🧘'], need: ['move', 'calm'], fx: { str: -1 }, text: 'Moving shakes off stress', fact: 'stress_tips' },
  { id: 'triple', nodes: ['😴', '🏃', '🧘'], need: ['sleep', 'move', 'calm'], fx: { str: -1, en: 1 }, text: 'Rest, move, calm: +1 ⚡ next week', fact: 'stress_tips' },
  { id: 'screensleep', nodes: ['📵', '😴'], need: ['h:curfew|winddown|screens', 'sleep'], fx: { slp: -1, scr: -1 }, text: 'Screens off → deeper sleep', fact: 'sleep_habits' },
  { id: 'social', nodes: ['🤗', '😊'], need: ['h:family|friend|hangout|help', 'h:yoga|quiet|gratitude|nature|play|read|plan|boundary'], fx: { bnd: 1, str: -1 }, text: 'Friends + calm time = lighter mood', fact: 'stress_tips' },
  { id: 'platemove', nodes: ['🥗', '🏃'], need: ['food', 'move'], fx: { fit: 1 }, text: 'Good fuel → stronger moves', fact: 'diabetes_prev' },
  { id: 'carehyg', nodes: ['🧼', '🩺'], need: ['h:hygiene', 'care'], fx: { care: 2 }, text: 'Clean hands + check-ups = well protected', fact: 'hand' },
];

/* ---------- cosmetics (permanent, never affect scores). premium: only via an optional pass track or the demo store ---------- */
const K = (id, type, e, name, look, premium) => ({ id, type, e, name, look, premium: !!premium });
OYH.COSMETICS = [
  K('pot.classic', 'pot', '🪴', 'Classic clay', { body: '#d87a5a', rim: '#c7684a' }),
  K('pot.sky', 'pot', '🩵', 'Sky blue', { body: '#6fb3d9', rim: '#4f97c0' }),
  K('pot.stripes', 'pot', '🎏', 'Stripes', { body: '#e9a15a', rim: '#d0843c', band: '#fff3e0', pattern: 'stripes' }),
  K('pot.sunrise', 'pot', '🌅', 'Sunrise', { body: '#f2a65a', rim: '#e07a5f', band: '#ffd166', pattern: 'band' }),
  K('pot.brass', 'pot', '🔔', 'Brass', { body: '#c9a227', rim: '#a8841a', band: '#f5dd7a', pattern: 'band' }),
  K('pot.indigo', 'pot', '🌌', 'Indigo night', { body: '#4b4fa6', rim: '#383c8c', band: '#c9c9ff', pattern: 'dots' }),
  K('pot.mint', 'pot', '🌿', 'Mint', { body: '#6cc4a1', rim: '#4aa883', band: '#e6fff4', pattern: 'stripes' }),
  K('pot.turmeric', 'pot', '🟡', 'Turmeric', { body: '#e8b631', rim: '#cf9a12', band: '#7a3e00', pattern: 'dots' }),
  K('pot.madhubani', 'pot', '🐟', 'Madhubani', { body: '#c23b3b', rim: '#9e2b2b', band: '#ffe08a', pattern: 'zigzag' }, 1),
  K('pot.mosaic', 'pot', '🔷', 'Mosaic', { body: '#2f7f9b', rim: '#226378', band: '#ffd6a5', pattern: 'dots' }, 1),
  K('pot.lotus', 'pot', '🪷', 'Lotus', { body: '#e58fb1', rim: '#c96d93', band: '#fff0f6', pattern: 'zigzag' }, 1),
  K('pot.warli', 'pot', '🏺', 'Warli', { body: '#8a4b2a', rim: '#6e3a1f', band: '#fff', pattern: 'zigzag' }, 1),
  K('leaf.natural', 'leaf', '🍃', 'Natural', { edge: 'none' }),
  K('leaf.jade', 'leaf', '💚', 'Jade', { edge: '#1f6e4a', stem: '#2e7d5b' }),
  K('leaf.pastel', 'leaf', '🩷', 'Pastel', { mix: '#ffffff', amt: 0.35 }),
  K('leaf.autumn', 'leaf', '🍂', 'Autumn', { mix: '#d9822b', amt: 0.35, stem: '#8a5a2b' }),
  K('leaf.golden', 'leaf', '✨', 'Golden edge', { edge: '#e0b020', glow: 1 }),
  K('leaf.moonlit', 'leaf', '🌙', 'Moonlit', { mix: '#b8c6ff', amt: 0.3, edge: '#ffffff', glow: 1 }),
  K('leaf.lime', 'leaf', '🍋', 'Lime', { mix: '#b5e655', amt: 0.3 }),
  K('leaf.harvest', 'leaf', '🌾', 'Harvest', { mix: '#e6c35c', amt: 0.3, stem: '#9a7b2f' }),
  K('leaf.neon', 'leaf', '💡', 'Neon', { edge: '#00e0ff', glow: 1 }, 1),
  K('leaf.monsoon', 'leaf', '🌧️', 'Monsoon', { mix: '#3a8fb7', amt: 0.3, edge: '#d9f2ff' }, 1),
  K('leaf.festive', 'leaf', '🎆', 'Festive', { edge: '#ff4f7b', glow: 1, mix: '#ffd166', amt: 0.15 }, 1),
  K('bg.cream', 'bg', '🤍', 'Cream', { a: '#fffaf1', b: '#fff3df' }),
  K('bg.dawn', 'bg', '🌄', 'Dawn', { a: '#ffe8d6', b: '#ffd1dc' }),
  K('bg.garden', 'bg', '🌼', 'Garden', { a: '#e9f7e4', b: '#cdeccf' }),
  K('bg.rangoli', 'bg', '🌸', 'Rangoli', { a: '#fff0e0', b: '#ffd7ec', dots: '#e2706a' }),
  K('bg.stars', 'bg', '⭐', 'Starry', { a: '#2b3570', b: '#4a3f86', dots: '#fff6c2', dark: 1 }),
  K('bg.meadow', 'bg', '🌾', 'Meadow', { a: '#f4fbe3', b: '#d9efb0' }),
  K('bg.sunset', 'bg', '🌇', 'Sunset', { a: '#ffb38a', b: '#c56bb0' }, 1),
  K('bg.himalaya', 'bg', '🏔️', 'Himalaya', { a: '#dff1ff', b: '#a9c9e8', dots: '#ffffff' }, 1),
  K('bg.beach', 'bg', '🏖️', 'Beach', { a: '#e5f8ff', b: '#ffe9b8' }, 1),
];
OYH.COSMETIC_DEFAULT = { pot: 'pot.classic', leaf: 'leaf.natural', bg: 'bg.cream' };

/* milestones: reached by play, each unlocks a free cosmetic forever */
OYH.MILESTONES = [
  { id: 'week1', e: '🌱', text: 'Finish your first week', reward: 'leaf.jade' },
  { id: 'chain1', e: '🔗', text: 'Trigger your first chain reaction', reward: 'bg.dawn' },
  { id: 'mom3', e: '🔥', text: 'Reach momentum 3', reward: 'pot.sky' },
  { id: 'all5', e: '🌈', text: 'Cover all 5 daily pillars in one week', reward: 'leaf.pastel' },
  { id: 'run1', e: '🏁', text: 'Finish a full run', reward: 'pot.stripes' },
  { id: 'care3', e: '🩺', text: 'Do 3 preventive actions in one run', reward: 'bg.garden' },
  { id: 'bloom', e: '🌸', text: 'Score 80 or more', reward: 'pot.sunrise' },
  { id: 'chal1', e: '🎯', text: 'Complete a 7-day challenge', reward: 'bg.rangoli' },
  { id: 'runs3', e: '🏅', text: 'Finish 3 runs', reward: 'leaf.golden' },
  { id: 'modes3', e: '🧭', text: 'Play all three modes', reward: 'pot.brass' },
  { id: 'quest3', e: '✅', text: 'Do 3 real-world quests', reward: 'leaf.autumn' },
  { id: 'root3', e: '🌳', text: 'Root 3 pillars in one run', reward: 'bg.stars' },
  { id: 'quiz5', e: '🧠', text: 'Answer 5 quiz questions right', reward: 'bg.meadow' },
];

/* real-world quests (shown at "Done for today" and unlocked on pass tracks). Tiny, general, safe actions. */
OYH.QUESTS = {
  food: [{ id: 'qf1', e: '🍎', text: 'Eat a fruit or veg with one meal' }, { id: 'qf2', e: '💧', text: 'Carry a water bottle today' }],
  move: [{ id: 'qm1', e: '🚶', text: 'Take a 10-minute walk' }, { id: 'qm2', e: '🪜', text: 'Take the stairs once' }],
  sleep: [{ id: 'qs1', e: '📵', text: 'Phone out of the bedroom tonight' }, { id: 'qs2', e: '⏰', text: 'Same bedtime as yesterday' }],
  calm: [{ id: 'qc1', e: '🌬️', text: 'Take five slow breaths' }, { id: 'qc2', e: '🤗', text: 'Talk to a friend or family member' }],
  habit: [{ id: 'qh1', e: '🧼', text: 'Wash hands before meals' }, { id: 'qh2', e: '🪥', text: 'Brush before bed' }],
  care: [{ id: 'qk1', e: '📋', text: 'Ask family when they last had a check-up' }, { id: 'qk2', e: '⛑️', text: 'Helmet or seatbelt on every ride' }],
  pass: [
    { id: 'pq_dark', e: '🛏️', text: 'Make your room dark and quiet tonight' }, { id: 'pq_read', e: '📖', text: 'Read a few pages instead of scrolling in bed' },
    { id: 'pq_dance', e: '💃', text: 'Dance to one song' }, { id: 'pq_chore', e: '🧺', text: 'Help with an active chore' },
    { id: 'pq_millet', e: '🌾', text: 'Try a millet dish this week' }, { id: 'pq_half', e: '🥗', text: 'Half your plate veg at one meal' },
  ],
};

/* seasonal passes: return every year, progress never expires, no countdowns. XP comes from that pillar's habits.
   free track: quests, a pot and a leaf. optional premium track: cosmetics and an extra challenge only. */
OYH.PASS_XP = 30; OYH.PASS_TIERS = 8;
OYH.PASSES = [
  { id: 'sleep', e: '🌙', pillar: 'sleep', months: [0, 1, 2, 3], name: 'Sleep Reset pass', challenge: 'sleepReset',
    free: { 2: { quest: 'pq_dark' }, 4: { cos: 'pot.indigo' }, 6: { quest: 'pq_read' }, 8: { cos: 'leaf.moonlit' } },
    prem: { 3: { cos: 'pot.lotus' }, 5: { chal: 'examSleep' }, 7: { cos: 'bg.himalaya' } } },
  { id: 'move', e: '🏃', pillar: 'move', months: [4, 5, 6, 7], name: 'Activity Consistency pass', challenge: 'activeWeek',
    free: { 2: { quest: 'pq_dance' }, 4: { cos: 'pot.mint' }, 6: { quest: 'pq_chore' }, 8: { cos: 'leaf.lime' } },
    prem: { 3: { cos: 'pot.warli' }, 5: { chal: 'monsoonMove' }, 7: { cos: 'leaf.monsoon' } } },
  { id: 'food', e: '🥗', pillar: 'food', months: [8, 9, 10, 11], name: 'Nutrition Balance pass', challenge: 'balancedPlate',
    free: { 2: { quest: 'pq_millet' }, 4: { cos: 'pot.turmeric' }, 6: { quest: 'pq_half' }, 8: { cos: 'leaf.harvest' } },
    prem: { 3: { cos: 'pot.madhubani' }, 5: { chal: 'festivePlate' }, 7: { cos: 'leaf.festive' } } },
];
/* demo store: premium cosmetics + the premium pass bundle. No prices, no payment code, no network. */
OYH.STORE = ['bundle.pass', 'pot.mosaic', 'leaf.neon', 'bg.sunset', 'bg.beach', 'pot.lotus', 'pot.warli', 'pot.madhubani', 'leaf.monsoon', 'leaf.festive', 'bg.himalaya'];

/* ---------- 7-day challenges: one quick card per day. 2 = great, 1 = okay, 0 = not this time. Seeded order + one twist ---------- */
const D = (id, e, title, a, b, c) => ({ id, e, title, o: [[a, 2], [b, 0], [c, 1]] });
OYH.DAYCARDS = {
  sleep: [
    D('s1', '📱', '10 p.m. Reels are calling', 'Phone to the charger outside', 'Five more minutes… six times', 'Set a 15-minute timer'),
    D('s2', '🌙', 'Weekend! Stay up till 2?', 'Usual bedtime, maybe a little later', 'Party till 2, sleep till noon', 'Midnight, then sleep in a bit'),
    D('s3', '⏰', 'The alarm rings', 'Up, curtains open', 'Snooze five times', 'One snooze, then up'),
    D('s4', '🛏️', 'The room is bright and noisy', 'Curtains shut, lights off', 'Sleep with the TV on', 'Pull the blanket over your head'),
    D('s5', '🥱', 'Tired after school or work', 'A short walk in daylight', 'A long nap at 6 p.m.', 'Stretch for 5 minutes'),
    D('s6', '😟', 'Worries keep you awake', 'Write them down, slow breaths', 'Scroll till sleepy', 'Lie there thinking'),
    D('s7', '🎮', 'Game invite at 11 p.m.', 'Play tomorrow afternoon', 'Till 3 a.m.!', 'One match, then bed'),
    D('s8', '📚', 'Test tomorrow', 'Revise early, sleep on time', 'All-nighter', 'Revise till midnight'),
  ],
  food: [
    D('f1', '🍱', 'Lunch box time', 'Roti, sabzi, dal and fruit', 'Chips and a cola', 'Paratha, no veggies'),
    D('f2', '🍿', '4 p.m. snack', 'Fruit or roasted chana', 'A big packet of namkeen', 'Biscuits and milk'),
    D('f3', '🥤', 'Thirsty', 'Water or nimbu paani', 'A sugary soft drink', 'Packaged juice'),
    D('f4', '🍚', 'Dinner plate', 'Half veggies, then dal and rice', 'Just rice and pickle', 'Big rice, small sabzi'),
    D('f5', '🌅', 'Breakfast rush', 'Poha with peanuts and veggies', 'Skip it', 'White bread and jam'),
    D('f6', '🛵', 'Food app offer', 'Cook a quick khichdi', 'Order the large combo', 'Order, share, add salad'),
    D('f7', '🥭', 'Market day', 'Seasonal fruit and greens', 'Only snacks', 'The usual, plus one veg'),
    D('f8', '🍬', 'Sweets at a party', 'One piece, enjoy it slowly', 'The whole plate', 'Two or three'),
  ],
  move: [
    D('m1', '🛗', 'Lift or stairs?', 'Stairs', 'Lift for one floor', 'Stairs on the way down'),
    D('m2', '🌧️', 'Rainy evening', 'Indoor dance or skipping', 'Lie on the sofa', 'Stretch for 5 minutes'),
    D('m3', '📞', 'A long phone call', 'Walk while talking', 'Lying down', 'Stand up halfway'),
    D('m4', '🏏', 'Friends playing outside', 'Join the game', 'Watch from the window', 'Play for 10 minutes'),
    D('m5', '💪', 'Ten free minutes', 'Squats and push-ups', 'Scroll', 'A few stretches'),
    D('m6', '🛒', 'Shop 1 km away', 'Walk or cycle there', 'Order delivery', 'Auto there, walk back'),
    D('m7', '🪑', 'Two hours of sitting', 'Stand and move every half hour', 'Stay glued to the chair', 'One break'),
    D('m8', '🌄', 'Sunday morning', 'Family walk or ride', 'Sleep in, then TV', 'A short walk'),
  ],
};
OYH.TWISTS = [
  D('exam', '📝', 'Twist: exam eve', 'Revise, then sleep on time', 'Cram all night', 'Revise till late'),
  D('festival', '🪔', 'Twist: festival day', 'Celebrate and keep your routine', 'Party, forget everything', 'Celebrate, catch up tomorrow'),
  D('monsoon', '☔', 'Twist: monsoon downpour', 'Indoor plan B', 'Give up for today', 'Half the plan'),
  D('guests', '🚪', 'Twist: surprise guests', 'Include them in your plan', 'Drop everything', 'A short version'),
];
OYH.CHALLENGES = [
  { id: 'sleepReset', e: '🌙', pass: 'sleep', deck: 'sleep', twists: ['exam', 'festival', 'guests'], name: '7-day Sleep Reset', d: 'One small sleep choice a day.' },
  { id: 'balancedPlate', e: '🍽️', pass: 'food', deck: 'food', twists: ['festival', 'guests', 'monsoon'], name: 'Balanced Plate week', d: 'Seven meals, seven chances.' },
  { id: 'activeWeek', e: '🏃', pass: 'move', deck: 'move', twists: ['monsoon', 'exam', 'guests'], name: 'Active week', d: 'Move a little more each day.' },
  { id: 'examSleep', e: '📚', pass: 'sleep', deck: 'sleep', twists: ['exam', 'exam'], premium: 1, name: 'Exam-week sleep', d: 'Two exam eves in one week.' },
  { id: 'monsoonMove', e: '☔', pass: 'move', deck: 'move', twists: ['monsoon', 'monsoon'], premium: 1, name: 'Monsoon movers', d: 'Keep moving through the rain.' },
  { id: 'festivePlate', e: '🪔', pass: 'food', deck: 'food', twists: ['festival', 'festival'], premium: 1, name: 'Festive plate', d: 'Celebrate and stay balanced.' },
];
OYH.CHAL_GOAL = 10; // points out of 14 to complete; 12 = ★★, 14 = ★★★

/* awareness days that return every year (no countdowns): shown as a gentle banner in their month */
OYH.DAYS = [
  { id: 'whd', m: 3, d: 7, e: '🌍', fact: 'whd' }, { id: 'wntd', m: 4, d: 31, e: '🚭', fact: 'wntd' },
  { id: 'idy', m: 5, d: 21, e: '🧘', fact: 'idy' }, { id: 'wmhd', m: 9, d: 10, e: '💚', fact: 'wmhd' }, { id: 'wdd', m: 10, d: 14, e: '🔵', fact: 'wdd' },
];
})(typeof window !== 'undefined' ? window : globalThis);
