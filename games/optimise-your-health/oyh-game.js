/* Optimise Your Health: engine, UI and HRS app layer. © 2026 Harpreet Raj Singh.
   Engine = pure state transitions on S (seeded, saveable JSON). UI = render(S). App layer = autosave, best score, language, a11y. */
'use strict';
(function () {
const D = window.OYH_DATA, TR = window.OYH_I18N || {};
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10;
const HAS_HRS = !!window.HRS;
const store = HAS_HRS ? HRS.store : { get(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
const sfx = n => HAS_HRS && HRS.sfx(n), buzz = n => { if (HAS_HRS) return HRS.buzz(n); try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate({ light: 10, medium: 20, success: [15, 40, 15], warning: [30, 60, 30] }[n] || 10); } catch (e) {} }, announce = m => HAS_HRS && HRS.announce(String(m).replace(/<[^>]+>/g, ''));
const RM = () => HAS_HRS ? HRS.reduceMotion() : matchMedia('(prefers-reduced-motion: reduce)').matches;
const QS = new URLSearchParams(location.search), FAST = QS.has('fast');

/* ================= i18n: English from the data + UI table; हिन्दी / ਪੰਜਾਬੀ from oyh-i18n.js ================= */
const LANGS = ['en', 'hi', 'pa'], LANG_LABEL = { en: 'English', hi: 'हिन्दी', pa: 'ਪੰਜਾਬੀ' };
const EN = {
  'ui.brand': 'Optimise Your Health', 'ui.title': 'Optimise Your Health', 'ui.sub': 'for a long, healthy and fun life',
  'ui.pitch': 'Spend one shared pool of ⚡ energy across six pillars of life. No single right answer: any steady, joyful balance can win.',
  'ui.loop1': 'Event', 'ui.loop2': 'Plan your week', 'ui.loop3': 'See the ripple', 'ui.pick': 'Who\'s playing?',
  'ui.cont': 'Continue', 'ui.how': 'How to play', 'ui.new': 'New game', 'ui.best': 'Best', 'ui.weeks': '{n} weeks', 'ui.last': 'Last played',
  'ui.disc': 'Educational game, not medical advice. It never diagnoses or prescribes. For health concerns, see a qualified doctor.',
  'ui.by': 'A game by <b>Harpreet Raj Singh</b>™ · SDG 3: Good Health and Well-being',
  'ui.week': 'Week {n} of {T}', 'ui.wkShort': 'Wk {n}/{T}', 'ui.thisWeek': 'This week', 'ui.season': 'Season',
  'ui.vitals': 'Next-day readout', 'ui.pillars': 'Your six pillars', 'ui.pool': 'Left this week',
  'ui.choose': 'How do you respond?', 'ui.cantAfford': 'Not enough left', 'ui.letPass': 'Let it pass (do nothing)',
  'ui.plan': 'Plan the rest of your week', 'ui.planHint': 'Tap habits to spend what you have left. Unused points are simply rest.',
  'ui.all': 'All', 'ui.endWeek': 'End week', 'ui.next': 'Next week', 'ui.finish': 'See my report card', 'ui.change': 'Change',
  'ui.youChose': 'You chose', 'ui.recap': 'Week {n} recap', 'ui.ripples': 'Ripples this week', 'ui.later': 'Something from earlier caught up',
  'ui.gameFx': 'Game effects', 'ui.dyk': 'Did you know?', 'ui.realFact': 'Real fact', 'ui.tradNote': 'Tradition note', 'ui.source': 'Source',
  'ui.pointsNote': 'Pillar, vital and pool numbers are simplified game points, not medical measurements.',
  'ui.tired': '😴 Tired tax: sleep debt is high, so most habits cost +1 ⚡ this week.',
  'ui.snappy': '😣 Stress tax: you feel scattered, so Mind and Heart habits cost +1 ⚡.',
  'ui.later?': '⏳ may have a later effect', 'ui.once': 'once per game', 'ui.done': 'done',
  'ui.curve': 'Curveball', 'ui.quiz': 'Quick quiz', 'ui.quizSub': 'From the facts you have seen. A right answer gives +1 ⚡ next week.',
  'ui.right': 'Correct! +1 ⚡ next week.', 'ui.wrong': 'Not quite. The answer: {a}.', 'ui.hint': 'Hint', 'ui.skip': 'Skip',
  'ui.report': 'Report card', 'ui.score': 'Long-life wellbeing score', 'ui.outOf': 'out of 100', 'ui.balance': 'Pillar balance',
  'ui.helped': 'What helped', 'ui.tips': 'Gentle tips for next time', 'ui.facts': 'Facts you discovered', 'ui.noHelped': 'Try building a habit two or more weeks in a row; repeated habits count here.',
  'ui.keepGoing': 'Your balance held up well. Keep enjoying what works for you.', 'ui.newBest': 'New best!', 'ui.prevBest': 'Your best: {s}',
  'ui.again': 'Play again', 'ui.otherMode': 'Change mode', 'ui.allGames': 'All games', 'ui.sustain': 'Sustainability',
  'ui.archetype': 'Your style: {a}', 'ui.optional': 'optional', 'ui.welcome': '💾 Welcome back! {m}, week {n} of {T}.',
  'ui.newConfirm': 'Start a new game?', 'ui.newConfirmP': 'Your saved game ({l}) will be replaced.', 'ui.cancel': 'Cancel', 'ui.startNew': 'Start new',
  'ui.close': 'Close', 'ui.language': 'Language', 'ui.home': 'Home: all games', 'ui.help': 'How to play',
  'ui.coachE': 'Each week starts with an event. Pick a response: it costs ⚡ energy from this week\'s pool.',
  'ui.coachP': 'Now spend what is left on habits. Pillars affect each other: poor sleep makes habits cost more, family time buffers stress, overtime drains sleep.',
  'ui.gotIt': 'Got it',
  'ui.helpH1': 'How to play', 'ui.help1': '<b>1. Event.</b> Life throws a card at you: a festival, an exam, a deadline. Choose how to respond.',
  'ui.help2': '<b>2. Plan.</b> Spend the rest of your ⚡ energy on habits across six pillars.',
  'ui.help3': '<b>3. Ripple.</b> See next-day energy, mood, immunity and focus. Some effects arrive weeks later.',
  'ui.help4': '<b>4. Report card.</b> Any steady, joyful balance can score well. Spirit is optional but gives a calm bonus.',
  'ui.helpH2': 'How the pillars interact (game rules)',
  'ui.helpI': '<li>Sleep debt makes most habits cost more Energy and lowers Focus.</li><li>Family and friends build a "bond bank" that buffers stress.</li><li>Overtime and late-night screens borrow from sleep.</li><li>Festive feasts are fun, with a possible energy dip next week.</li><li>Movement builds a fitness base that pays back slowly.</li><li>High stress drags down Mind, Heart, Fun and even Work.</li>',
  'ui.helpH3': 'Modes', 'ui.helpH4': 'Ayurveda, herbs and tradition',
  'ui.helpTrad': 'The game includes traditional Indian wellness practices such as dinacharya (daily routine), ritucharya (seasonal routine), yoga and pranayama, oil massage and kitchen herbs. They are shown as a <b>traditional system of wellness practices</b>, with sources from the Ministry of Ayush (CCRAS), WHO and the US NCCIH. Where scientific evidence is limited, the game says so. Herbs are never shown as cures.',
  'ui.helpHerb': '🌿 <b>Herbs can interact with medicines.</b> If you take any medicine, are pregnant or have a health condition, ask a doctor or qualified practitioner before using herbal products. Never replace doctors, medicines or check-ups with home remedies.',
  'ui.helpH5': 'Real facts vs game rules', 'ui.helpSep': 'Blue "Did you know?" notes are real facts with a named source. Everything else (pillar points, costs, interactions, scores) is a simplified game model, not a medical prediction.',
  'ui.helpH6': 'Disclaimer', 'ui.helpDisc': 'Optimise Your Health is an educational game. It is <b>not medical advice</b> and does not diagnose, treat or prescribe. Always consult a qualified health professional about your own health. Not affiliated with WHO, ICMR-NIN, the Ministry of Ayush or any other body cited.',
  'ui.helpH7': 'Sources', 'ui.helpH8': 'Ayurveda words', 'ui.gloss': '<dt>Dinacharya</dt><dd>Daily routine: waking early, cleansing, oil massage, exercise, regular meals and sleep.</dd><dt>Ritucharya</dt><dd>Adjusting food and routine to the six seasons (ritus).</dd><dt>Abhyanga</dt><dd>Traditional oil self-massage.</dd><dt>Pranayama</dt><dd>Yogic breathing practices.</dd><dt>Dosha (vata, pitta, kapha)</dt><dd>Ayurveda\'s traditional concept of body-mind types. Used here only for light humour; online "dosha quizzes" are not a diagnosis.</dd>',
  'ui.keys': 'Keyboard: 1–3 pick a response, Enter continues.',
  'n.tired': '😴 Sleep debt is high: next week most habits cost +1 ⚡ and Focus suffers.',
  'n.buffer': '🤝 Your bond bank absorbed some of this week\'s stress.',
  'n.spirit': '🕊️ Calm bonus: a strong Spirit pillar softened stress this week.',
  'n.burnout': '🔥 Stress is very high. Mind, Heart and Work are all feeling it.',
  'n.screens': '📱 Late-night screens are eating into sleep and Focus.',
  'n.junk': '🍟 Convenience food is piling up and dragging Energy down.',
  'n.fit': '💪 Your fitness base is paying off: steady Energy.',
  'n.season': '🥭 Seasonal food bonus: in tune with {r}.',
  'n.sickRisk': '🤧 Low immunity: a cold is more likely next week.',
  'n.injuryRisk': '⚠️ Hard training on little sleep risks a strain.',
  'n.rested': '🌙 Well rested: next week you have more ⚡ Energy.',
  'n.lowE': '🪫 Low energy readout: next week you have less ⚡.',
  'n.quiet': '🍃 A quiet week. Unused points became rest.',
  'acc.slp': '😴 sleep debt', 'acc.str': '😣 stress', 'acc.jnk': '🍟 junk load', 'acc.scr': '📱 screens', 'acc.bnd': '🤝 bond', 'acc.fit': '💪 fitness', 'acc.hyg': '🧼 hygiene', 'acc.chk': '🩺 check-up', 'acc.en': '⚡ next week', 'acc.at': '⚡ next week', 'acc.sick': '🤒 cold risk',
  'g.Ap': 'A+', 'g.A': 'A', 'g.B': 'B', 'g.C': 'C', 'g.D': 'D', 'g.E': 'Try again',
  'ui.monthsLong': 'January February March April May June July August September October November December',
};
// v3: short, visual-first copy (long explanations stay in the help sheet)
Object.assign(EN, {
  'ui.disc1': 'Not medical advice', 'ui.allGames': 'All games', 'ui.about': 'About', 'ui.privacy': 'Privacy',
  'ui.story': 'Tap for the story', 'ui.pickOne': 'Pick one', 'ui.go': 'Choose', 'ui.info': 'More info',
  'ui.suggest': 'Suggested', 'ui.undo': 'Undo', 'ui.add': 'Add', 'ui.remove': 'Remove', 'ui.basketEmpty': 'Tap habits to plan',
  'ui.drag': 'Drag ⚡ onto a habit', 'ui.noSugg': 'Nothing more fits this week', 'ui.planS': 'Your week plan',
  'ui.streak': '{n}-week growth streak!', 'ui.bloom': 'Your plant is in bloom!', 'ui.wb': 'Wellbeing', 'ui.hudTap': 'Tap for details',
  'ui.recapS': 'Week {n}', 'ui.tipsS': 'Tips', 'ui.noHelped2': 'Repeat a habit to see it here',
  'ui.pillarsS': 'Pillars', 'ui.vitalsS': 'Vitals', 'ui.sustainS': 'Sustain',
  'ui.cm.e1': 'Life happens', 'ui.cm.e2': 'Tap, then tap again or swipe → to choose', 'ui.cm.e3': 'Grow all six leaves',
  'ui.cm.p1': 'Pick a pillar', 'ui.cm.p2': 'Tap to add', 'ui.cm.p3': 'Or try a suggested plan',
  'ui.next1': 'Next', 'ui.skipTour': 'Skip', 'ui.tourAgain': 'Show the tips again',
  'hbs.sleep': 'Early to bed', 'hbs.walk': 'Walk & play', 'hbs.sport': 'Sport', 'hbs.thali': 'Home thali', 'hbs.seasonal': 'Seasonal food',
  'hbs.mindful': 'Mindful eating', 'hbs.yoga': 'Yoga & breath', 'hbs.abhyanga': 'Oil massage', 'hbs.hygiene': 'Hygiene', 'hbs.nature': 'Nature time',
  'hbs.checkup': 'Check-up', 'hbs.herbs': 'Kitchen herbs', 'hbs.study': 'Deep study', 'hbs.read': 'Read & learn', 'hbs.curfew': 'Phone out',
  'hbs.family': 'Family meal', 'hbs.friend': 'Friend time', 'hbs.help': 'Seva', 'hbs.quiet': 'Quiet time', 'hbs.gratitude': 'Gratitude',
  'hbs.work': 'Focused work', 'hbs.overtime': 'Overtime', 'hbs.chores': 'Chores', 'hbs.boundary': 'Log off', 'hbs.play': 'Hobby & play',
  'hbs.series': 'Movie night', 'hbs.hangout': 'Hang out',
});
/* v4: short labels for choices, one-line facts, new UI words */
Object.assign(EN, {"evs.monsoon.c0":"Indoor yoga",
  "evs.monsoon.c1":"Chai & pakoras",
  "evs.monsoon.c2":"Family dance",
  "evs.diwali.c0":"Eat a few, share",
  "evs.diwali.c1":"Eat everything",
  "evs.diwali.c2":"Gift fruit",
  "evs.wedding.c0":"Dance at all",
  "evs.wedding.c1":"Key functions only",
  "evs.wedding.c2":"Skip it",
  "evs.exams.c0":"Revise, sleep well",
  "evs.exams.c1":"All-nighter",
  "evs.exams.c2":"Study group",
  "evs.deadline.c0":"Work till midnight",
  "evs.deadline.c1":"Deliver tomorrow",
  "evs.deadline.c2":"80%, then dinner",
  "evs.groupchat.c0":"Mute, sleep",
  "evs.groupchat.c1":"Scroll till 3",
  "evs.groupchat.c2":"One meme, stop",
  "evs.samosa.c0":"One samosa, chat",
  "evs.samosa.c1":"Daily ritual",
  "evs.samosa.c2":"Fruit chaat, walk",
  "evs.stairs.c0":"Take the stairs",
  "evs.stairs.c1":"Wait 20 minutes",
  "evs.stairs.c2":"Stair race",
  "evs.nani.c0":"Drink, sleep early",
  "evs.nani.c1":"Decline, nap",
  "evs.nani.c2":"Learn her recipe",
  "evs.sneeze.c0":"Wash hands",
  "evs.sneeze.c1":"Share the chips",
  "evs.sneeze.c2":"Rest, open window",
  "evs.friendneed.c0":"Call and listen",
  "evs.friendneed.c1":"Send ❤️",
  "evs.friendneed.c2":"Walk tomorrow",
  "evs.sunday.c0":"Park walk",
  "evs.sunday.c1":"Sleep till noon",
  "evs.sunday.c2":"Quiet sacred place",
  "evs.biryani.c0":"Order it",
  "evs.biryani.c1":"Quick khichdi",
  "evs.biryani.c2":"Split one",
  "evs.cricket.c0":"Watch with family",
  "evs.cricket.c1":"Alone till 1 a.m.",
  "evs.cricket.c2":"Scores, then sleep",
  "evs.holi.c0":"Natural colours",
  "evs.holi.c1":"Hide indoors",
  "evs.holi.c2":"Play, then clean",
  "evs.parents.c0":"Book check-ups",
  "evs.parents.c1":"\"Next month\"",
  "evs.parents.c2":"Buy a new one",
  "evs.volcano.c0":"Build it, late",
  "evs.volcano.c1":"Order one online",
  "evs.volcano.c2":"Let them lead",
  "evs.tiffin.c0":"Swap and share",
  "evs.tiffin.c1":"Own dal-roti",
  "evs.tiffin.c2":"Skip lunch, play",
  "evs.cartoon.c0":"Homework first",
  "evs.cartoon.c1":"Three episodes",
  "evs.cartoon.c2":"Homework with friend",
  "evs.cycle.c0":"Cycle to school",
  "evs.cycle.c1":"Wheelies!",
  "evs.cycle.c2":"Sunday family rides",
  "evs.gamelevel.c0":"Save and sleep",
  "evs.gamelevel.c1":"Play till late",
  "evs.gamelevel.c2":"Play with sibling",
  "evs.maggi.c0":"Join till late",
  "evs.maggi.c1":"Go to bed",
  "evs.maggi.c2":"Fruit, leave early",
  "evs.internship.c0":"Accept it",
  "evs.internship.c1":"Ask for part-time",
  "evs.internship.c2":"Own project",
  "evs.fest.c0":"Organise it",
  "evs.fest.c1":"Evenings only",
  "evs.fest.c2":"Quiet library",
  "evs.heatwave.c0":"Sunrise walk",
  "evs.heatwave.c1":"AC and series",
  "evs.heatwave.c2":"Rest, evening play",
  "evs.navratri.c0":"Every night",
  "evs.navratri.c1":"Two nights",
  "evs.navratri.c2":"Meals and prayers",
  "evs.dadi.c0":"Accept champi",
  "evs.dadi.c1":"Too busy",
  "evs.dadi.c2":"Massage her feet",
  "evs.traffic.c0":"Podcast",
  "evs.traffic.c1":"Honk back",
  "evs.traffic.c2":"Call parents",
  "evs.promotion.c0":"Leave on time",
  "evs.promotion.c1":"Last one standing",
  "evs.promotion.c2":"Home and rest",
  "evs.dosha.c0":"Laugh, close it",
  "evs.dosha.c1":"12 more quizzes",
  "evs.dosha.c2":"Read on dinacharya",
  "evs.resolution.c0":"Three walks weekly",
  "evs.resolution.c1":"Two hours daily!",
  "evs.resolution.c2":"Exercise buddy",
  "evs.relatives.c0":"Cook together",
  "evs.relatives.c1":"Hide at work",
  "evs.relatives.c2":"Family outing",
  "evs.gurpurab.c0":"Do seva",
  "evs.gurpurab.c1":"Langar with family",
  "evs.gurpurab.c2":"Skip this year",
  "evs.eid.c0":"Visit, celebrate",
  "evs.eid.c1":"WhatsApp wishes",
  "evs.eid.c2":"Go early, cook",
  "evs.christmas.c0":"Handmade gift",
  "evs.christmas.c1":"Panic-buy a mug",
  "evs.christmas.c2":"Sing carols",
  "evs.worknight.c0":"Close the laptop",
  "evs.worknight.c1":"Finish it all",
  "evs.worknight.c2":"3-line plan, sleep",
  "fas.pa_adult":"WHO: adults, 150–300 active minutes a week.",
  "fas.pa_kids":"WHO: kids and teens, 60 active minutes a day on average.",
  "fas.inactive":"Too little activity: 20–30% higher risk of death.",
  "fas.teens_inactive":"81% of teens worldwide don't move enough.",
  "fas.sitting":"Any movement beats none. Sit less.",
  "fas.sugar":"WHO: keep free sugars below 10% of daily energy.",
  "fas.salt":"WHO: adults, under 5 g of salt a day.",
  "fas.fruitveg":"WHO: 400 g+ fruit and veg a day, age 10+.",
  "fas.nin_plate":"ICMR-NIN: half your plate veg, greens and fruit.",
  "fas.nin_burden":"ICMR-NIN: unhealthy diets drive 56.4% of India's disease burden.",
  "fas.nin_upf":"ICMR-NIN: minimise ultra-processed, high fat-sugar-salt foods.",
  "fas.spices":"Spices like turmeric and cumin are rich in antioxidants.",
  "fas.sleepadult":"Adults: 7 or more hours of sleep a night.",
  "fas.sleepteen":"Teens 13–18: 8–10 hours of sleep a day.",
  "fas.sleeplearn":"Enough sleep is linked to better attention and learning.",
  "fas.hand":"Good handwashing with soap takes 40–60 seconds.",
  "fas.oral":"Oral diseases affect nearly 3.7 billion people.",
  "fas.htn":"High BP often has no symptoms. Get it checked.",
  "fas.longhours":"55+ work hours a week: 35% higher stroke risk.",
  "fas.burnout":"WHO: burn-out is an occupational phenomenon, not a medical condition.",
  "fas.lonely":"Loneliness affects 1 in 6 people worldwide.",
  "fas.connect":"Against loneliness: call a friend, put the phone away.",
  "fas.teen_mh":"1 in 7 people aged 10–19 has a mental disorder.",
  "fas.nature":"120+ nature minutes a week: linked to better well-being.",
  "fas.yoga":"Yoga may help stress and sleep; evidence is still limited.",
  "fas.idy":"21 June is the UN's International Day of Yoga.",
  "fas.tm":"WHO has a 2025–2034 strategy for traditional medicine.",
  "fas.dinacharya":"Dinacharya: a traditional daily routine, not a treatment.",
  "fas.ritucharya":"Ritucharya: adapt food and routine to the season.",
  "fas.turmeric":"Not enough evidence that turmeric helps any condition.",
  "fas.interact":"Herbs can interact with medicines. Ask your doctor first.",
  "fas.metals":"Some Ayurvedic products contained lead or mercury. Use licensed ones.",
  "fas.ginger":"Ginger may ease pregnancy nausea; other uses are uncertain.",
  "ui.more4":"More habits",
  "ui.done4":"Done",
  "ui.next4":"Next",
  "ui.src4":"Source",
  "ui.quiz4":"Quiz?",
  "ui.energyL":"Energy left: {n} of {T}",
  "ui.details":"Details",
  "ui.plantH":"Your plant",
  "ui.plantS":"Your plant, wellbeing {n}. Tap for details",
  "ui.fx4":"What it changed",
  "ui.cost4":"Costs {n} energy",
  "ui.picked":"Picked",
  "ui.notEnough":"Not enough energy",
  "ui.h4a":"<b>1. Event.</b> Life throws a card at you. Tap how you respond; you then see what it changed.",
  "ui.h4b":"<b>2. Plan.</b> Tap habits until your ⚡ energy runs out. The dots on a habit are its cost; it is greyed out only when it costs more than you have left. Sleep debt and stress make some habits cost more, and tiredness or illness shrinks next week's energy. Tap again to remove. <i>More habits</i> shows all of them.",
  "ui.h4c":"<b>3. Grow.</b> Your plant shows your wellbeing. Tap the small plant at the top any time to see your six pillars and next-day vitals. Some effects arrive weeks later.",
  "ui.h4d":"<b>4. Report card.</b> Any steady, joyful balance can score well. Spirit is optional but gives a calm bonus.",
  "hbs.sleep":"Early sleep"});
/* v5: six health pillars, long-term layer, passes, cosmetics, challenges */
Object.assign(EN, {
  'ui.pitch': 'Spend one shared pool of ⚡ energy across six pillars of health. No single right answer: any steady, joyful balance can win.',
  'ui.snappy': '😣 Stress tax: you feel scattered, so Move and Food habits cost +1 ⚡.',
  'ui.disc': 'Educational game, not medical advice. It never diagnoses or prescribes. Tips are general population recommendations, not personal advice. For health concerns, see a qualified doctor.',
  'ui.help4': '<b>4. Report card.</b> Any steady, joyful balance can score well. Your long-term scores reward consistency.',
  'ui.h4d': '<b>4. Report card.</b> Any steady, joyful balance can score well. Long-term scores (Healthy Habits, Preventive Care, Resilience) reward weeks of steady habits, not one perfect week.',
  'ui.h4e': '<b>5. Momentum.</b> Cover 3 or more daily pillars in a week to grow momentum 🔥. Missing a week never takes points away: your first miss is a rest week, then a shield 🛡️ covers you, and otherwise you simply start fresh.',
  'ui.h4f': '<b>6. Rooted habits 🌱.</b> Cover a pillar 3 weeks running and it becomes rooted: its bigger habits cost 1 less ⚡ and it fades more slowly. Every 2 rooted pillars add +1 ⚡ to your week.',
  'ui.h4g': '<b>7. Chain reactions 🔗.</b> Some habits help each other in the same week, for example an active day makes sleep easier.',
  'ui.coachP': 'Now spend what is left on habits. Pillars affect each other: poor sleep makes habits cost more, friends and calm time buffer stress, late screens borrow from sleep.',
  'ui.helpI': '<li>Sleep debt makes most habits cost more energy and lowers Focus.</li><li>Family and friends build a "bond bank" that buffers stress.</li><li>Late-night screens borrow from sleep.</li><li>Festive feasts are fun, with a possible energy dip next week.</li><li>Movement builds a fitness base that pays back slowly.</li><li>Check-ups fade slowly: one visit keeps that pillar steady for a while.</li>',
  'n.calmbuf': '🧘 Calm bonus: strong stress management softened stress this week.',
  'ui.genpop': 'General population recommendations, not personal advice.',
  'ui.disc2': 'Educational game · not medical advice',
  'ui.helpPil': 'The six pillars', 'ui.helpPilNote': 'All tips are general population recommendations from the named sources, not personal advice. Check-up reminders are general: ask a doctor which check-ups suit you.',
  'ui.helpH9': 'Momentum, shields and rooted habits', 'ui.helpH10': 'Passes, garden and shop',
  'ui.helpPass': 'Passes return every year, progress never expires and there are no timers. The free track is complete on its own. The optional premium track holds only cosmetics and extra challenges. Nothing you own changes energy or scores.',
  'ui.helpData': 'Everything is saved on this device only. No account, no ads, no notifications, nothing is sent anywhere.',
  /* momentum, rooting, chains */
  'ui.mom': 'Momentum', 'ui.momS': 'Momentum {n}. Shields {s}.',
  'mom.bal': 'Balanced week! Momentum {n}', 'mom.shieldEarned': 'Balanced week! Shield earned', 'mom.rest': 'Rest week: momentum kept',
  'mom.shield': 'Shield used: momentum kept', 'mom.fresh': 'Fresh start: every week counts',
  'ui.rootedT': '{p} is rooted 🌱', 'ui.rootedS': 'Rooted pillar: cheaper habits, slower fade', 'ui.rootBonus': '+{n} ⚡ from rooted pillars',
  'ui.chain': 'Chain reaction', 'ui.chainsN': '{n} chain reactions', 'ui.chainNext': 'Combo ready',
  'ui.longH': 'Long-term scores', 'ui.longNote': 'Long-term scores grow with steady weeks.',
  /* milestones & cosmetics */
  'ui.unlocked': 'Unlocked!', 'ui.equip': 'Use it', 'ui.notNow': 'Later', 'ui.equipped': 'In use', 'ui.locked': 'Locked',
  'ui.garden': 'My garden', 'ui.gardenS': 'Garden', 'ui.pots': 'Pots', 'ui.leaves': 'Leaves', 'ui.bgs': 'Backgrounds', 'ui.milestones': 'Milestones',
  'ui.howGet': 'How to get it', 'ui.viaMs': 'Milestone: {m}', 'ui.viaPass': '{p}, tier {n}', 'ui.viaPrem': '{p}, premium tier {n}', 'ui.viaShop': 'Shop (optional)',
  'ui.premTag': 'Premium', 'ui.freeForever': 'Yours forever',
  /* passes */
  'ui.passS': 'Pass', 'ui.passes': 'Seasonal passes', 'ui.passNote': 'Returns every year. Progress never expires.', 'ui.featured': 'This season',
  'ui.free': 'Free track', 'ui.prem': 'Premium track (optional)', 'ui.tier': 'Tier {n}', 'ui.xp': '{n} XP', 'ui.xpTo': '{n} XP to the next tier',
  'ui.passHow': 'Earn XP from {p} habits and challenges.', 'ui.premNote': 'Cosmetics and extra challenges only. Never changes scores.',
  'ui.premEdition': '🏫 Included in your school edition', 'ui.premLocked': 'Optional extra', 'ui.premOwned': 'Premium track on',
  'ui.quest': 'Real-world quest', 'ui.newChal': 'New challenge', 'ui.tierUp': '{p}: tier {n}!', 'ui.allTiers': 'All tiers done! Keep playing for fun.',
  /* shop (demo only) */
  'ui.store': 'Shop', 'ui.storeNote': 'Cosmetic only. Scores never change.', 'ui.storeOff': 'Purchases are switched off in this version. Everything you need to play is free.',
  'ui.demoBuy': 'Unlock (demo)', 'ui.demoLabel': 'DEMO: no money is charged', 'ui.owned': 'Owned', 'ui.preview': 'Preview',
  'ui.gateT': 'Ask a grown-up', 'ui.gateQ': 'Grown-ups only: what is {a} × {b}?', 'ui.gateWrong': 'Not quite. Ask a grown-up to help.', 'ui.gateOk': 'Continue',
  'ui.demoDone': 'Unlocked (demo). No money was charged.',
  'st.bundle.pass': 'Premium pass tracks', 'st.bundle.pass.d': 'Turns on the optional premium track of every pass.',
  /* challenges */
  'ui.chal': 'Challenges', 'ui.chalS': 'Challenge', 'ui.chalNote': 'Seven quick days. A fresh mix every time.', 'ui.dayN': 'Day {n} of 7',
  'ui.play': 'Play', 'ui.stars': '{n} of 3 stars', 'ui.bestStars': 'Best', 'ui.chalDone': 'Challenge complete!', 'ui.chalTry': 'Nice try! Play again any time.',
  'ui.great': 'Great choice!', 'ui.okay': 'Not bad!', 'ui.notThis': 'Maybe next time', 'ui.twist': 'Twist!', 'ui.chalPts': '{n} of {m} points',
  'ui.chalExit': 'Leave the challenge?', 'ui.chalResume': 'Continue challenge', 'ui.xpGain': '+{n} XP',
  /* cross-run report & teacher summary */
  'ui.history': 'My progress', 'ui.historyS': 'Progress', 'ui.noRuns': 'Finish a run to see your progress here.', 'ui.runsN': 'Runs finished: {n}',
  'ui.trendUp': '▲ {n} vs earlier runs', 'ui.trendDn': '▼ {n} vs earlier runs', 'ui.trendEq': 'Steady vs earlier runs', 'ui.lastRuns': 'Recent runs',
  'ui.reportDisc': 'Game scores only. Not a health check, diagnosis or medical advice.',
  'ui.teacher': 'Teacher summary', 'ui.teacherNote': 'Totals from this device only. No names. Nothing is sent anywhere.', 'ui.print': 'Print',
  'ui.tRuns': 'Runs finished', 'ui.tAvg': 'Average score', 'ui.tFacts': 'Facts seen', 'ui.tQuiz': 'Quiz answers right', 'ui.tQuests': 'Real-world quests picked',
  'ui.tChal': 'Challenges completed', 'ui.tWeak': 'Pillar to talk about next', 'ui.tPill': 'Average pillar levels', 'ui.tModes': 'Runs by mode', 'ui.na': '–',
  /* done for today */
  'ui.dft': 'Done for today', 'ui.dftT': 'Done for today. Well played!', 'ui.dftL': 'Your plant is saved.',
  'ui.bye': 'See you next time 🌙',
  /* grown-ups */
  'ui.grown': 'Grown-ups', 'ui.grownT': 'Grown-up settings', 'ui.limits': 'Time limits, quiet hours & PIN',
  'ui.premSchool': 'Allow the optional premium track in School mode', 'ui.demoFlag': 'Show demo purchases (no real money)',
  'ui.editionFlag': 'School/Organisation edition (all unlocked, no shop, teacher summary)', 'ui.edition': '🏫 School edition',
  'ui.grownNote': 'Stored on this device only.', 'ui.saved': 'Saved',
  'ui.sessionLeft': '{n} min left today',
});
Object.assign(EN, {
  'hbs.thali': 'Home thali', 'hbs.grains': 'Whole grains', 'hbs.fruit': 'Fruit snack', 'hbs.seasonal': 'Seasonal food', 'hbs.mindful': 'Mindful eating',
  'hbs.walk': 'Walk & play', 'hbs.sport': 'Sport', 'hbs.active': 'Active breaks', 'hbs.strength': 'Strength',
  'hbs.sleep': 'Early sleep', 'hbs.routine': 'Sleep routine', 'hbs.winddown': 'Wind-down',
  'hbs.yoga': 'Yoga & breath', 'hbs.quiet': 'Quiet time', 'hbs.gratitude': 'Gratitude', 'hbs.family': 'Family meal', 'hbs.friend': 'Friend time',
  'hbs.help': 'Seva', 'hbs.nature': 'Nature time', 'hbs.play': 'Hobby & play', 'hbs.hangout': 'Hang out', 'hbs.read': 'Read & learn',
  'hbs.plan': 'Plan ahead', 'hbs.boundary': 'Log off', 'hbs.series': 'Movie night',
  'hbs.hygiene': 'Hygiene', 'hbs.curfew': 'Phone out', 'hbs.screens': 'Screen limit', 'hbs.nothanks': 'No thanks', 'hbs.morning': 'Morning routine',
  'hbs.abhyanga': 'Oil massage', 'hbs.herbs': 'Kitchen herbs',
  'hbs.checkup': 'Check-up', 'hbs.dental': 'Dentist', 'hbs.bpcheck': 'BP check', 'hbs.bpfamily': 'Family BP', 'hbs.vaccine': 'Vaccine card',
  'hbs.safety': 'Helmet & belt', 'hbs.healthq': 'Questions list', 'hbs.eyes': 'Eye rest',
  'evs.vape.c0': 'No thanks, walk away', 'evs.vape.c1': 'Try once', 'evs.vape.c2': 'Tell a trusted adult',
  'evs.drinks.c0': 'Soft drinks, dance', 'evs.drinks.c1': 'Keep up', 'evs.drinks.c2': 'Leave early together',
  'evs.toffee.c0': 'One, then brush', 'evs.toffee.c1': 'Five, no brushing', 'evs.toffee.c2': 'Ask for a dentist',
  'evs.helmet.c0': 'Helmet first', 'evs.helmet.c1': 'Skip it once', 'evs.helmet.c2': 'Walk instead',
  'evs.whd.c0': 'Visit the stalls', 'evs.whd.c1': 'Grab free samples', 'evs.whd.c2': 'Bring family',
  'evs.notobacco.c0': 'Make a poster', 'evs.notobacco.c1': 'Ignore it', 'evs.notobacco.c2': 'Smoke-free home pledge',
  'evs.mhday.c0': 'Breathing session', 'evs.mhday.c1': 'Too busy', 'evs.mhday.c2': 'Check on a friend',
  'evs.diabday.c0': 'Chaat, then walk', 'evs.diabday.c1': 'Sneak samosas', 'evs.diabday.c2': 'Ask a doctor',
  'fas.fibre': 'WHO: 25 g+ of natural fibre a day, age 10+.',
  'fas.nin_water': 'ICMR-NIN: about 8 glasses (2 litres) of water a day.',
  'fas.nin_busy': 'ICMR-NIN: on busy days, stand up every half hour.',
  'fas.nin_kids_pa': 'ICMR-NIN: kids and teens, 60+ active minutes a day.',
  'fas.muscle': 'WHO: muscle-strengthening helps everyone. Any activity beats none.',
  'fas.sleep_habits': 'WHO: regular bedtimes, a dark room, fewer devices.',
  'fas.move_sleep': 'WHO: being active by day can help you sleep.',
  'fas.stress_what': 'WHO: a little stress is normal; coping skills help.',
  'fas.stress_tips': 'WHO: routine, sleep, friends, food and exercise ease stress.',
  'fas.tobacco': 'WHO: no safe level of tobacco. Nicotine harms young brains.',
  'fas.tobacco_deaths': 'WHO: tobacco kills 7 million+ people a year.',
  'fas.alcohol': 'WHO: alcohol is toxic; even low drinking carries some risk.',
  'fas.diabetes_prev': 'WHO: diet, activity and no tobacco can prevent type 2 diabetes.',
  'fas.vacc': 'WHO: immunization is one of public health\'s biggest successes.',
  'fas.whd': '7 April is World Health Day, WHO\'s birthday.',
  'fas.wntd': '31 May is World No Tobacco Day.',
  'fas.wmhd': '10 October is World Mental Health Day.',
  'fas.wdd': '14 November is World Diabetes Day.',
  'day.whd': 'World Health Day · 7 April', 'day.wntd': 'World No Tobacco Day · 31 May', 'day.idy': 'International Day of Yoga · 21 June',
  'day.wmhd': 'World Mental Health Day · 10 October', 'day.wdd': 'World Diabetes Day · 14 November', 'ui.dayNote': 'Returns every year',
});
Object.assign(EN, { 'ui.doors': 'More to explore' });
// data strings into the English table under stable keys
(function registerEn() {
  const put = (k, v) => { if (v != null) EN[k] = v; };
  for (const [m, x] of Object.entries(D.MODE_TEXT)) { put(`mode.${m}.name`, x.name); put(`mode.${m}.age`, x.age); put(`mode.${m}.tag`, x.tag); }
  D.PILLARS.forEach(p => { put(`p.${p.id}`, p.name); put(`ps.${p.id}`, p.short); put(`pt.${p.id}`, D.PILLAR_TEXT[p.id]); });
  D.VITALS.forEach(v => put(`v.${v.id}`, v.name)); D.RES.forEach(r => put(`r.${r.id}`, r.name));
  D.LONG.forEach(l => { put(`lg.${l.id}`, l.name); put(`lgd.${l.id}`, l.d); });
  D.RITU.forEach(r => put(`ritu.${r.id}`, r.name)); for (const [k, v] of Object.entries(D.RITU_TIP)) put(`rtip.${k}`, v);
  D.HABITS.forEach(h => { put(`hb.${h.id}.n`, h.name); put(`hb.${h.id}.d`, h.desc); });
  D.EVENTS.forEach(e => { put(`ev.${e.id}.t`, e.title); put(`ev.${e.id}.x`, e.text); e.choices.forEach((c, i) => put(`ev.${e.id}.c${i}`, c.label)); });
  D.CURVEBALLS.forEach(c => put(`cb.${c.id}`, c.text)); for (const [k, v] of Object.entries(D.LATER)) put(`lt.${k}`, v);
  D.FACTS.forEach(f => put(`fa.${f.id}`, f.text));
  D.QUIZ.forEach(q => { put(`q.${q.id}.q`, q.q); q.o.forEach((o, i) => put(`q.${q.id}.o${i}`, o)); put(`q.${q.id}.h`, q.hint); });
  D.TITLES.forEach((x, i) => put(`ti.${i}`, x[2])); for (const [k, v] of Object.entries(D.ARCH)) put(`ar.${k}`, v);
  for (const [k, v] of Object.entries(D.TIPS)) put(`tip.${k}`, v); for (const [k, v] of Object.entries(D.HELPED)) put(`hp.${k}`, v);
  D.CHAINS.forEach(c => put(`ch.${c.id}`, c.text));
  D.COSMETICS.forEach(c => put(`cos.${c.id}`, c.name));
  D.MILESTONES.forEach(m => put(`ms.${m.id}`, m.text));
  Object.values(D.QUESTS).forEach(l => l.forEach(q => put(`qu.${q.id}`, q.text)));
  D.PASSES.forEach(p => put(`pass.${p.id}`, p.name));
  D.CHALLENGES.forEach(c => { put(`chal.${c.id}.n`, c.name); put(`chal.${c.id}.d`, c.d); });
  Object.values(D.DAYCARDS).concat([D.TWISTS]).forEach(l => l.forEach(c => { put(`dc.${c.id}.t`, c.title); c.o.forEach((o, i) => put(`dc.${c.id}.o${i}`, o[0])); }));
})();
let LANG = 'en';
function t(k, p) { let s = (TR[LANG] && TR[LANG][k]); if (s == null) s = EN[k]; if (s == null) s = k; if (p) s = s.replace(/\{(\w+)\}/g, (m, n) => p[n] != null ? p[n] : m); return s; }
const monthName = m => t('ui.monthsLong').split(' ')[m % 12];
const IN_APP = !!window.HRS_GAMES;
function readLang() { let l = null; try { l = HAS_HRS ? HRS.lang() : localStorage.getItem('hrs-lang'); } catch (e) {} l = String(l || '').replace(/"/g, '').slice(0, 2); return LANGS.includes(l) ? l : 'en'; }

/* ================= engine (oyh-engine.js) + long-term layer (oyh-meta.js) ================= */
const E = window.OYH_ENGINE, META = window.OYH_META, WB = window.HRSWellbeing || null;
const { PIDS, DAILY, HAB, EVT, FACT, QZ, monthOf, ritOf, newGame, chooseEvent, toggleHabit, habitCost, habitsFor, habitLocked, afford, isRooted, coverage, chainsFor,
  endWeek, answerQuiz, nextWeek, score, newChallenge, dayCard, pickDay, CHAL } = E;
const K = 1.5;
window.OYH_EN = EN;
window.OYH = { newGame, startWeek: E.startWeek, chooseEvent, unchoose: E.unchoose, toggleHabit, endWeek, answerQuiz, nextWeek, score, habitCost, habitsFor, afford, D };
META.init({ store, query: QS });

/* ================= UI (v5: one thing + one action per screen; long-term layer behind small doors) ================= */
let S = null, CH = null, mode = null, busy = false, storyOpen = false, picks = null, sheetKind = null, endOpen = false, revealT = 0, revealGo = null, chalBusy = false;
const pill = id => D.PILLARS.find(p => p.id === id);
const ACC_GOOD_NEG = { slp: 1, str: 1, jnk: 1, scr: 1 };
const EMO = /^\p{Extended_Pictographic}/u;
const splitE = (s, dflt) => { const m = String(s).match(/^(\S+)\s+(.*)$/s); return m && EMO.test(m[1]) ? [m[1], m[2]] : [dflt, String(s)]; };
const accE = k => splitE(t('acc.' + k), '•')[0], accL = k => splitE(t('acc.' + k), '')[1];
const PM = () => D.MODES[S.mode].preview;
const srs = s => `<span class="sr">${esc(s)}</span>`;
const poolN = () => S.pool.e, baseN = () => S.base.e;
const COS = META.COS;
const curMode = () => (S && S.mode) || store.get(LAST_MODE) || 'college';
const wbProfile = m => m === 'school' ? 'school' : m === 'adult' ? 'adult' : 'college';
/* effect chips (shown only after a choice is made) */
function fxViz(fx, pm) {
  const out = []; fx = { ...fx }; if (fx.at) { fx.en = (fx.en || 0) + fx.at; delete fx.at; }
  for (const k in fx) {
    const v = fx[k]; if (!v) continue;
    if (PIDS.includes(k)) {
      const P = pill(k), up = v > 0, n = Math.round(Math.abs(v) * K);
      const mag = pm === 'exact' ? (up ? '+' : '−') + n : up ? (v >= 4 ? '▲▲' : '▲') : (v <= -3 ? '▼▼' : '▼');
      out.push(`<span class="pd ${up ? 'up' : 'dn'}" style="--c:${P.c}"><i aria-hidden="true">${P.e}</i><b aria-hidden="true">${mag}</b>${srs(t('ps.' + k) + ' ' + mag)}</span>`);
    } else if (t('acc.' + k) !== 'acc.' + k) {
      const good = ACC_GOOD_NEG[k] ? v < 0 : v > 0, ar = v > 0 ? '▲' : '▼';
      out.push(`<span class="ad ${good ? 'up' : 'dn'}"><i aria-hidden="true">${accE(k)}</i><b aria-hidden="true">${ar}</b>${srs(accL(k) + ' ' + ar)}</span>`);
    }
  }
  return out.join('');
}
const VCOL = v => v >= 65 ? '#2f9a6e' : v >= 45 ? '#eea63a' : '#e0674f';
/* ---------- the wellbeing plant: stem height = overall wellbeing, one leaf per pillar, flower blooms when thriving.
   Cosmetics (pot, leaf style, background) are purely visual and never touch the engine. ---------- */
const LEAF = [[-1, 92], [1, 80], [-1, 68], [1, 56], [-1, 44], [1, 33]];
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const x = hexRgb(a), y = hexRgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
function wellbeing(st) { return clamp(Math.round(PIDS.reduce((a, k) => a + st.p[k], 0) / PIDS.length * 0.55 + D.VITALS.reduce((a, v) => a + st.vit[v.id], 0) / D.VITALS.length * 0.45), 0, 100); }
function lookWith(over) { const l = META.equipped(); if (over) { const c = COS[over]; if (c) l[c.type] = c; } return l; }
function potPattern(uid, P) {
  if (!P.pattern || P.pattern === 'band') return '';
  const b = P.band || '#fff';
  const body = P.pattern === 'stripes' ? `<rect width="3" height="6" fill="${b}" opacity=".55"/>` : P.pattern === 'dots' ? `<circle cx="3" cy="3" r="1.2" fill="${b}" opacity=".8"/>` : `<path d="M0 4.5l1.5-3 1.5 3 1.5-3 1.5 3" stroke="${b}" stroke-width="1" fill="none" opacity=".85"/>`;
  return `<pattern id="pp-${uid}" width="6" height="6" patternUnits="userSpaceOnUse">${body}</pattern>`;
}
function plantSvg(cls, uid, look) {
  uid = uid || cls; look = look || META.equipped();
  const L = look.leaf.look || {}, P = look.pot.look || {};
  const leafC = c => L.mix ? mix(c, L.mix, L.amt || 0.3) : c, edge = L.edge && L.edge !== 'none' ? L.edge : '';
  const leaves = D.PILLARS.map((p, i) => { const [sd, y] = LEAF[i];
    return `<g class="lf" data-p="${p.id}" style="transform-origin:50px ${y}px"><path d="M50 ${y}c${sd * 8} -12 ${sd * 24} -14 ${sd * 32} -8c${-sd * 6} 12 ${-sd * 20} 16 ${-sd * 32} 8z" fill="${leafC(p.c)}"${edge ? ` stroke="${edge}" stroke-width="1.3"` : ''}/><path d="M50 ${y}c${sd * 10} -5 ${sd * 18} -7 ${sd * 26} -7" stroke="rgba(255,255,255,.55)" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`; }).join('');
  const petals = Array.from({ length: 6 }, (_, i) => `<ellipse cx="50" cy="13" rx="5" ry="9" transform="rotate(${i * 60} 50 22)" fill="url(#pt-${uid})"/>`).join('');
  const body = P.body || '#d87a5a', rim = P.rim || '#c7684a', pat = potPattern(uid, P);
  return `<svg class="plant ${cls || ''}${L.glow ? ' glow' : ''}" viewBox="0 0 100 130" aria-hidden="true" data-pot="${look.pot.id}" data-leaf="${look.leaf.id}"><defs><linearGradient id="pt-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7c55c"/><stop offset="1" stop-color="#ef7b5f"/></linearGradient><linearGradient id="pot-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${body}"/><stop offset="1" stop-color="${mix(body, '#000000', 0.18)}"/></linearGradient>${pat}</defs>
    <ellipse cx="50" cy="126" rx="26" ry="3" fill="rgba(29,42,38,.08)"/>
    <g class="grow"><g class="sway"><path class="stem" d="M50 108C48 86 53 60 50 24" stroke="${L.stem || '#3f8f5f'}" stroke-width="3.2" fill="none" stroke-linecap="round"/>${leaves}<g class="flower">${petals}<circle cx="50" cy="22" r="5.5" fill="#fff4d6"/></g><circle class="bud" cx="50" cy="23" r="4.2" fill="#9ccf8a"/></g></g>
    <path class="pot" d="M30 106h40l-5 20H35z" fill="url(#pot-${uid})"/>${pat ? `<path d="M30 106h40l-5 20H35z" fill="url(#pp-${uid})"/>` : ''}${P.pattern === 'band' ? `<path d="M32.2 113h35.6l-1 4H33.2z" fill="${P.band}" opacity=".9"/>` : ''}<rect class="pot" x="27" y="102" width="46" height="7" rx="3.5" fill="${rim}"/></svg>`;
}
function bgHtml(look) { const B = (look || META.equipped()).bg.look; return `<span class="pbg${B.dark ? ' dark' : ''}" aria-hidden="true" style="--bga:${B.a};--bgb:${B.b};${B.dots ? `--bgd:${B.dots}` : ''}"></span>`; }
function setPlant(svg, st) {
  if (!svg || !st) return; const w = wellbeing(st);
  svg.style.setProperty('--g', (0.5 + w / 200).toFixed(3));
  svg.querySelectorAll('.lf').forEach(l => l.style.setProperty('--s', (0.25 + clamp(st.p[l.dataset.p], 0, 100) / 100 * 0.95).toFixed(3)));
  svg.classList.toggle('bloom', w >= 66); svg.classList.toggle('budding', w >= 48 && w < 66); svg.classList.toggle('wilt', w < 35);
  svg.setAttribute('data-w', w);
}
function fullPlant(svg) { if (!svg) return; svg.style.setProperty('--g', '1'); svg.querySelectorAll('.lf').forEach((l, i) => l.style.setProperty('--s', [1, .9, .95, .8, .85, .75][i])); svg.classList.add('bloom'); }
/* ---------- header: home, thin progress bar, small plant (tap = pillar sheet), help ---------- */
function topbar() {
  const wk = $('#wk'), pb = $('#plantBtn'), playing = S && S.phase !== 'end' && !$('#scr-play').hidden, chal = CH && !$('#scr-chal').hidden;
  if (playing || chal) { const done = playing ? S.week + (S.phase === 'result' ? 1 : S.phase === 'plan' ? 0.6 : 0.25) : CH.day + (CH.done ? 0 : 0.3), T = playing ? S.T : 7;
    wk.hidden = false; wk.innerHTML = `<i style="width:${(Math.min(done, T) / T * 100).toFixed(1)}%"></i>`;
    wk.setAttribute('role', 'progressbar'); wk.setAttribute('aria-valuemin', '0'); wk.setAttribute('aria-valuemax', T); wk.setAttribute('aria-valuenow', playing ? S.week + 1 : Math.min(7, CH.day + 1));
    wk.setAttribute('aria-label', playing ? `${t('ui.week', { n: S.week + 1, T: S.T })}, ${monthName(monthOf(S))}` : t('ui.dayN', { n: Math.min(7, CH.day + 1) })); }
  else wk.hidden = true;
  if (playing && S.phase !== 'result') { pb.hidden = false; const key = META.equipped(); const sig = key.pot.id + key.leaf.id; if (!pb.querySelector('.plant') || pb.dataset.sig !== sig) { pb.innerHTML = plantSvg('mini', 'mn'); pb.dataset.sig = sig; } setPlant(pb.querySelector('.plant'), S); pb.setAttribute('aria-label', t('ui.plantS', { n: wellbeing(S) })); }
  else pb.hidden = true;
  $('#helpBtn').setAttribute('aria-label', t('ui.help')); $('#homeBtn').setAttribute('aria-label', t('ui.home'));
  document.title = t('ui.title') + (LANG === 'en' ? ' | Educational game by Harpreet Raj Singh' : ' · Harpreet Raj Singh Games');
}
const SCREENS = ['#scr-title', '#scr-play', '#scr-end', '#scr-chal'];
function show(id) { SCREENS.forEach(s => $(s).hidden = s !== id); window.scrollTo(0, 0); }
function focusH() { const h = document.querySelector('main section:not([hidden]) h1, main section:not([hidden]) h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
function langPicker() {
  if (IN_APP) return '';
  return `<div class="langs" role="radiogroup" aria-label="${esc(t('ui.language'))}">${LANGS.map(l => `<button type="button" role="radio" class="lang" data-lang="${l}" lang="${l}" aria-checked="${LANG === l}">${LANG_LABEL[l]}</button>`).join('')}</div>`;
}
function fitDock() { const d = $('#dock'); document.body.style.setProperty('--dockH', (d.innerHTML ? d.offsetHeight : 0) + 'px'); }
function setDock(html) { $('#dock').innerHTML = html; fitDock(); }
function tipChips(list, cls) {
  if (!list.length) return '';
  return `<div class="tipsw ${cls || ''}"><div class="tips">${list.map(([id, e, txt, c]) => `<button type="button" class="tchip" data-tip="${esc(id)}" data-text="${esc(txt)}" aria-expanded="false" aria-label="${esc(txt)}"${c ? ` style="--c:${c}"` : ''}><span aria-hidden="true">${e}</span></button>`).join('')}</div><p class="tipbub" role="status" hidden></p></div>`;
}
function toggleTip(btn) {
  const w = btn.closest('.tipsw'), bub = w.querySelector('.tipbub'), on = btn.getAttribute('aria-expanded') !== 'true';
  w.querySelectorAll('.tchip').forEach(b => b.setAttribute('aria-expanded', 'false'));
  btn.setAttribute('aria-expanded', String(on)); bub.hidden = !on; bub.textContent = on ? btn.dataset.text : ''; sfx('tap'); buzz('light');
}
/* ---------- title: plant, name, three mode tiles, a row of small doors (challenges, pass, garden, progress, shop) ---------- */
const SAVE_KEY = 'hrs_save_health_v1', TUT_KEY = 'hrs_tut_health_v4', LAST_MODE = 'hrs_health_mode', CHAL_KEY = 'hrs_health_chal_v5';
const bestKey = m => 'hrs_best_health_' + m;
const tut = k => !!(store.get(TUT_KEY) || {})[k], tutDone = k => { const d = store.get(TUT_KEY) || {}; if (!d[k]) { d[k] = 1; store.set(TUT_KEY, d); } };
function loadSave() { const r = store.get(SAVE_KEY); return r && r.v === 5 && r.S && r.S.v === 5 && !r.S.over && D.MODES[r.S.mode] ? r : null; }
const saveLabel = st => `${D.MODES[st.mode].e} ${t('mode.' + st.mode + '.name')} · ${t('ui.week', { n: Math.min(st.week + 1, st.T), T: st.T })}`;
const discLine = () => `<details class="disc"><summary>⚕️ ${esc(t('ui.disc1'))} <span class="mut" aria-hidden="true">ⓘ</span></summary><p>${esc(t('ui.disc'))}</p></details>`;
const footLinks = () => `<div class="tlinks"><a href="../../index.html">🏠 ${esc(t('ui.allGames'))}</a><a href="../../about.html">${esc(t('ui.about'))}</a><a href="../../privacy.html">${esc(t('ui.privacy'))}</a></div><p class="credit">${t('ui.by')}</p>`;
function doors() {
  const m = curMode(), fp = META.featured(), list = [['chalBtn', '🎯', t('ui.chalS')], ['passBtn', fp.e, t('ui.passS')], ['gardenBtn', '🪴', t('ui.gardenS')], ['histBtn', '📊', t('ui.historyS')]];
  if (META.storeVisible(m)) list.push(['storeBtn', '🛍️', t('ui.store')]);
  if (META.edition()) list.push(['teachBtn', '🧑‍🏫', t('ui.teacher')]);
  return `<nav class="doors" aria-label="${esc(t('ui.doors'))}">${list.map(([id, e, l]) => `<button type="button" class="door" id="${id}" aria-haspopup="dialog"><span aria-hidden="true">${e}</span><small>${esc(l)}</small></button>`).join('')}</nav>`;
}
function renderTitle() {
  const sv = loadSave(), last = store.get(LAST_MODE), day = META.todayDay();
  $('#scr-title').innerHTML = `${langPicker()}
   <div class="hero">${bgHtml()}${plantSvg('title-plant')}</div>
   <h1>${esc(t('ui.title'))}</h1>
   ${META.edition() ? `<p class="edchip">${esc(t('ui.edition'))}</p>` : ''}
   ${sv ? `<button class="cta cont" id="contBtn">⏯ ${esc(t('ui.cont'))}<span class="sr"> · ${esc(saveLabel(sv.S))}</span></button>` : ''}
   <div class="modes" role="group" aria-label="${esc(t('ui.pick'))}">${Object.keys(D.MODES).map(m => { const b = store.get(bestKey(m)), nm = t('mode.' + m + '.name'), ag = t('mode.' + m + '.age'), wk = t('ui.weeks', { n: D.MODES[m].T });
     return `<button class="mode${last === m ? ' last' : ''}" data-mode="${m}" aria-label="${esc(nm)}, ${esc(ag)}, ${esc(wk)}${b ? `, ${esc(t('ui.best'))} ${b.score}` : ''}"><span class="me" aria-hidden="true">${D.MODES[m].e}</span><b aria-hidden="true">${esc(nm)}</b>${b ? `<span class="mb" aria-hidden="true">🏆${b.score}</span>` : ''}</button>`; }).join('')}</div>
   ${doors()}
   ${day ? `<p class="daychip"><span aria-hidden="true">${day.e}</span> ${esc(t('day.' + day.id))}</p>` : ''}
   <details class="disc tline"><summary>⚕️ ${esc(t('ui.disc2'))} <span class="mut" aria-hidden="true">ⓘ</span></summary><p>${esc(t('ui.disc'))}</p><p class="credit">${t('ui.by')}</p></details>
   <button type="button" class="link grownBtn" id="grownBtn">👪 ${esc(t('ui.grown'))}</button>`;
  show('#scr-title'); setDock(''); topbar();
  fullPlant($('#scr-title .plant'));
}
/* ---------- event: big scene, short title, 2-3 big choices (label only); effects revealed after choosing ---------- */
function renderEvent() {
  const e = EVT[S.event], anyOk = e.choices.some(c => afford(S.pool, c.cost)), hint = !tut('e');
  $('#stage').innerHTML = `<article class="ev" aria-labelledby="evT">
      <button type="button" class="scene${e.day ? ' dayev' : ''}" id="storyBtn" aria-expanded="${storyOpen}" aria-controls="evStory" aria-label="${esc(t('ui.story'))}"><span class="orb o1" aria-hidden="true"></span><span class="orb o2" aria-hidden="true"></span><span class="ee" aria-hidden="true">${e.e}</span>${e.day ? `<span class="daytag" aria-hidden="true">${esc(t('ui.dayNote'))}</span>` : ''}<span class="story" id="evStory" ${storyOpen ? '' : 'hidden'}>${esc(t('ev.' + e.id + '.x'))}</span></button>
      <h2 id="evT">${esc(t('ev.' + e.id + '.t'))}</h2>
      <div class="choices" role="group" aria-labelledby="evT">${e.choices.map((c, i) => { const ok = afford(S.pool, c.cost), n = c.cost;
        return `<button type="button" class="choice" data-choice="${i}" ${ok ? '' : 'disabled'}><span>${esc(t('evs.' + e.id + '.c' + i))}</span>${n ? `<span class="cost" aria-hidden="true">⚡${n}</span>${srs(t('ui.cost4', { n }))}` : ''}${hint && i === 0 ? '<span class="hint4" aria-hidden="true">👆</span>' : ''}</button>`; }).join('')}
      ${anyOk ? '' : `<button type="button" class="choice" data-choice="-1"><span>${esc(t('ui.letPass'))}</span></button>`}</div></article>`;
  setDock('');
}
function commitChoice(i) {
  if (busy || S.phase !== 'event') return;
  const e = EVT[S.event], c = i >= 0 ? e.choices[i] : null;
  if (!chooseEvent(S, i)) { buzz('warning'); return; }
  tutDone('e'); storyOpen = false; picks = null; sfx('select'); buzz('medium'); save();
  const fx = c ? fxViz(c.fx, PM()) : '';
  const go = () => { clearTimeout(revealT); revealGo = null; busy = false; renderPlay(); focusH(); };
  if (!fx || FAST) return go();
  busy = true; revealGo = go; document.querySelectorAll('.hint4').forEach(h => h.remove());
  const b = document.querySelector(`[data-choice="${i}"]`); if (b) b.classList.add('picked');
  document.querySelectorAll('.choice').forEach(x => { if (x !== b) x.classList.add('away'); });
  const sc = $('#storyBtn'), rv = document.createElement('div'); rv.className = 'reveal'; rv.setAttribute('role', 'status'); rv.innerHTML = `<span class="sr">${esc(t('ui.fx4'))}: </span>${fx}`;
  if (sc) { const st = $('#evStory'); if (st) st.hidden = true; sc.appendChild(rv); }
  revealT = setTimeout(go, RM() ? 1600 : 1300);
}
/* ---------- plan: one energy meter + 4 big suggested habit tiles; everything else behind "More habits" ---------- */
function rankHabits() {
  const g = S.p, cov = coverage(S), sc = h => { let s = 0; for (const k in h.fx) { const v = h.fx[k];
      if (PIDS.includes(k)) s += v > 0 ? v * (100 - g[k]) / 45 * (k === 'care' ? 0.75 : 1) : v * 1.4;
      else if (k === 'slp') s += -v * (0.4 + S.a.slp * 0.25); else if (k === 'str') s += -v * (0.3 + S.a.str * 0.2);
      else if (k === 'jnk' || k === 'scr') s += -v * (0.2 + S.a[k] * 0.15); else if (k === 'bnd' || k === 'fit') s += v * 0.5; }
    if (DAILY.includes(h.p) && !cov.includes(h.p)) s += 1.2;
    return s - habitCost(S, h) * 0.4; };
  const list = habitsFor(S).filter(h => !habitLocked(S, h) && afford(S.pool, habitCost(S, h))).map(h => [h, sc(h)]).sort((a, b) => b[1] - a[1]);
  const out = [], seen = {};
  list.forEach(([h]) => { if (out.length < 4 && !seen[h.p]) { out.push(h.id); seen[h.p] = 1; } });
  list.forEach(([h]) => { if (out.length < 4 && !out.includes(h.id)) out.push(h.id); });
  return out;
}
function meterHtml() { const n = poolN(), T = Math.max(baseN(), n), rb = S.rootBonus || 0;
  return `<div class="meter" role="img" aria-label="${esc(t('ui.energyL', { n, T }))}${rb ? '. ' + esc(t('ui.rootBonus', { n: rb })) : ''}"><span class="mi" aria-hidden="true">⚡</span><span class="seg" aria-hidden="true">${Array.from({ length: T }, (_, j) => `<i class="${j < n ? 'on' : ''}${j >= T - rb ? ' rt' : ''}"></i>`).join('')}</span><b aria-hidden="true">${n}</b>${rb ? `<span class="rbn" aria-hidden="true">🌱+${rb}</span>` : ''}</div>`; }
function tileHtml(id, hint) {
  const h = HAB[id], on = S.plan.includes(id), c = habitCost(S, h), lock = habitLocked(S, h), ok = on || (!lock && afford(S.pool, c)), rooted = isRooted(S, h.p);
  return `<button type="button" class="tile${on ? ' on' : ''}" data-habit="${id}" aria-pressed="${on}" ${ok ? '' : 'aria-disabled="true"'} style="--c:${pill(h.p).c}"><span class="te" aria-hidden="true">${h.e}</span><b>${esc(t('hbs.' + id))}</b><span class="dots" aria-hidden="true">${'<i></i>'.repeat(c)}</span>${rooted ? `<span class="rootm" aria-hidden="true">🌱</span>` : ''}<span class="tick" aria-hidden="true">✓</span>${srs(t('ps.' + h.p) + '. ' + t('ui.cost4', { n: c }) + (rooted ? '. ' + t('ui.rootedS') : '') + (lock ? '. ' + t('ui.done') : !ok ? '. ' + t('ui.notEnough') : ''))}${hint ? '<span class="hint4" aria-hidden="true">👆</span>' : ''}</button>`;
}
function chainPreview() {
  const ch = chainsFor(S, coverage(S)); if (!ch.length) return '<div class="chainpv" aria-hidden="true"></div>';
  const c = ch[ch.length - 1];
  return `<div class="chainpv on" role="status"><span aria-hidden="true">🔗 ${c.nodes.join('<i>→</i>')}</span>${ch.length > 1 ? `<small aria-hidden="true">+${ch.length - 1}</small>` : ''}<span class="sr">${esc(t('ui.chainNext'))}: ${esc(t('ch.' + c.id))}</span></div>`;
}
function renderPlan() {
  if (!picks) picks = rankHabits();
  const extra = S.plan.filter(id => !picks.includes(id)).length, hint = !tut('p');
  $('#stage').innerHTML = `<h2 class="sr" id="planT">${esc(t('ui.planS'))}</h2>
    ${meterHtml()}
    <div class="grid4" role="group" aria-labelledby="planT">${picks.map((id, i) => tileHtml(id, hint && i === 0)).join('')}</div>
    <div class="planrow"><button type="button" class="ghost morebtn" id="moreBtn" aria-haspopup="dialog">＋ ${esc(t('ui.more4'))}${extra ? ` <span class="badge" aria-label="${extra}">${extra}</span>` : ''}</button>${chainPreview()}</div>`;
  setDock(`<button class="cta" id="endBtn">${esc(t('ui.done4'))} ▶</button>`);
}
function doToggle(id) {
  const was = S.plan.includes(id), before = chainsFor(S, coverage(S)).length;
  if (!toggleHabit(S, id)) { buzz('warning'); sfx('bad'); document.querySelectorAll(`[data-habit="${id}"]`).forEach(b => { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); }); announce(t('ui.notEnough')); return false; }
  tutDone('p'); sfx(was ? 'tap' : 'select'); buzz('light'); save();
  const inSheet = sheetKind === 'more'; renderPlan(); if (inSheet) openMore(true); topbar();
  const f = document.querySelector(inSheet ? `#sheetCard [data-habit="${id}"]` : `#stage [data-habit="${id}"]`); if (f) f.focus({ preventScroll: true });
  if (!was) floatFx(id);
  const nowCh = chainsFor(S, coverage(S));
  if (!was && nowCh.length > before) { sfx('milestone'); const c = nowCh[nowCh.length - 1]; announce(t('ui.chainNext') + ': ' + t('ch.' + c.id)); }
  announce((was ? t('ui.remove') : t('ui.add')) + ': ' + t('hb.' + id + '.n') + '. ' + t('ui.energyL', { n: poolN(), T: baseN() }));
  return true;
}
/* ---------- sheets ---------- */
function openSheet(kind, html, label) { sheetKind = kind; const c = $('#sheetCard'); c.innerHTML = html; c.className = 'k-' + kind; $('#sheet').setAttribute('aria-labelledby', label); $('#sheet').classList.remove('hidden'); document.body.style.overflow = 'hidden'; if (HAS_HRS && HRS.parseEmoji) try { HRS.parseEmoji(c); } catch (e) {} }
const sheetHead = (id, title) => `<div class="sh"><h2 id="${id}">${title}</h2><button class="x" id="sheetX" aria-label="${esc(t('ui.close'))}">✕</button></div>`;
function openMore(keep) {
  const y = keep ? $('#sheetCard').scrollTop : 0;
  openSheet('more', `${sheetHead('moreT', esc(t('ui.more4')))}${meterHtml()}
    ${D.PILLARS.map(p => { const hs = habitsFor(S).filter(h => h.p === p.id && (S.plan.includes(h.id) || !habitLocked(S, h))); if (!hs.length) return '';
      return `<h3 class="mh" style="--c:${p.c}"><span aria-hidden="true">${p.e}</span> ${esc(t('ps.' + p.id))}${isRooted(S, p.id) ? ' <span class="rootm2">🌱</span>' : ''}</h3><div class="grid4 all" role="group" aria-label="${esc(t('p.' + p.id))}">${hs.map(h => tileHtml(h.id)).join('')}</div>`; }).join('')}
    <button class="cta sheetcta" id="sheetDone">${esc(t('ui.done4'))} ✓</button>`, 'moreT');
  $('#sheetCard').scrollTop = y;
}
function longRows(L) { return D.LONG.map(l => `<div class="prow lg" style="--c:#1f7f70"><span aria-hidden="true">${l.e}</span><span>${esc(t('lg.' + l.id))}</span><span class="pbar" aria-hidden="true"><i style="width:${L[l.id]}%"></i></span><b>${L[l.id]}</b></div>`).join(''); }
function openPlant() {
  const st = S, g = wellbeing(st), L = st.long || E.longScores(st);
  openSheet('plant', `${sheetHead('plantT', esc(t('ui.plantH')))}
    <div class="psheet"><div class="pwrap">${bgHtml()}${plantSvg('pl-plant', 'ps')}</div><p class="wbn">🌱 ${g}<span class="sr"> ${esc(t('ui.wb'))}</span></p>
    <p class="momline"><span aria-hidden="true">🔥</span> ${esc(t('ui.momS', { n: st.mom.n, s: st.mom.shields }))}</p>
    <h3>${esc(t('ui.pillars'))}</h3>${D.PILLARS.map(p => { const v = Math.round(st.p[p.id]), r = isRooted(st, p.id); return `<div class="prow" style="--c:${p.c}"><span aria-hidden="true">${p.e}</span><span>${esc(t('ps.' + p.id))}${r ? ` <span class="rootm2" title="${esc(t('ui.rootedS'))}">🌱</span>${srs(t('ui.rootedS'))}` : ''}</span><span class="pbar" aria-hidden="true"><i style="width:${v}%"></i></span><b>${v}</b></div>`; }).join('')}
    <h3>${esc(t('ui.vitals'))}</h3>${D.VITALS.map(v => { const x = st.vit[v.id]; return `<div class="prow" style="--c:${VCOL(x)}"><span aria-hidden="true">${v.e}</span><span>${esc(t('v.' + v.id))}</span><span class="pbar" aria-hidden="true"><i style="width:${x}%"></i></span><b>${x}</b></div>`; }).join('')}
    <h3>${esc(t('ui.longH'))}</h3>${longRows(L)}
    <p class="tiny mut">${esc(t('ui.pointsNote'))} ${esc(t('ui.genpop'))}</p></div>`, 'plantT');
  setPlant($('#sheetCard .plant'), st);
}
function openQuiz() {
  const q = S.quiz, Q = q && QZ[q.id]; if (!Q) return;
  openSheet('quiz', `${sheetHead('quizT', `❓ ${esc(t('ui.quiz'))} <span class="tk" aria-hidden="true">+1 ⚡</span>`)}
    <p class="qq">${esc(t('q.' + Q.id + '.q'))}</p>
    <div class="qo">${q.opts.map((o, i) => `<button type="button" data-quiz="${i}" class="${q.ans != null ? (o === 0 ? 'ok' : i === q.ans ? 'bad' : '') : ''}" ${q.ans != null ? 'disabled' : ''}>${esc(t('q.' + Q.id + '.o' + o))}</button>`).join('')}</div>
    ${q.ans == null && S.mode === 'school' && Q.hint ? `<details class="qhint"><summary>💡 ${esc(t('ui.hint'))}</summary>${esc(t('q.' + Q.id + '.h'))}</details>` : ''}
    ${q.ans != null ? `<p class="qr ${q.opts[q.ans] === 0 ? 'ok' : 'bad'}" role="status">${esc(q.opts[q.ans] === 0 ? t('ui.right') : t('ui.wrong', { a: t('q.' + Q.id + '.o0') }))}</p><button class="cta" id="sheetDone">${esc(t('ui.done4'))} ✓</button>` : ''}`, 'quizT');
}
/* ---------- result: plant grows + one big number + momentum + chain reaction + one short fact line ---------- */
function factCard(id) {
  const f = FACT[id]; if (!f) return '';
  const trad = f.kind === 'trad';
  return `<aside class="fact${trad ? ' trad' : ''}" aria-label="${esc(t('ui.dyk'))}"><span class="fi" aria-hidden="true">${trad ? '🌿' : '📘'}</span><div class="fb"><span class="lbl">${esc(trad ? t('ui.tradNote') : t('ui.realFact'))}</span><p>${esc(t('fa.' + id))}</p><a class="srcchip" href="${f.url}" target="_blank" rel="noopener"><span aria-hidden="true">🔗</span> ${esc(f.src)}</a></div></aside>`;
}
const MOM_E = { bal: '🔥', shieldEarned: '🛡️', rest: '🛌', shield: '🛡️', fresh: '🌱' };
function chainRow(ids) {
  const c = D.CHAINS.find(x => x.id === ids[0]); if (!c) return '';
  return `<div class="chainrow" role="status"><span class="cnodes" aria-hidden="true">${c.nodes.map((n, i) => `${i ? '<i class="arr" style="--i:' + i + '">→</i>' : ''}<span class="cn" style="--i:${i}">${n}</span>`).join('')}</span><b>${esc(t('ch.' + c.id))}</b>${ids.length > 1 ? `<small aria-hidden="true">+${ids.length - 1}</small>` : ''}<span class="sr">${esc(t('ui.chain'))}${ids.length > 1 ? ', ' + esc(t('ui.chainsN', { n: ids.length })) : ''}</span></div>`;
}
function renderResult() {
  const L = S.last, w0 = wellbeing(L.before), w1 = wellbeing(S), dw = w1 - w0, f = L.fact && FACT[L.fact], q = S.quiz && QZ[S.quiz.id] ? S.quiz : null;
  const mo = S.mom, ev = L.mom, momTxt = t('mom.' + ev, { n: L.momN });
  $('#stage').innerHTML = `<h2 class="sr" id="resT">${esc(t('ui.recapS', { n: S.week + 1 }))}</h2>
    <div class="rplant${L.chains.length ? ' compact' : ''}">${bgHtml()}${plantSvg('res-plant', 'rp')}</div>
    <div class="bignum ${dw >= 0 ? 'up' : 'dn'}" role="img" aria-label="${esc(t('ui.wb'))} ${w1} (${dw >= 0 ? '+' : '−'}${Math.abs(dw)})"><b id="wbN" aria-hidden="true">${w1}</b><em aria-hidden="true">${dw >= 0 ? '▲' : '▼'}${Math.abs(dw)}</em></div>
    <p class="momc m-${ev}" role="status"><span class="mi" aria-hidden="true">${MOM_E[ev]}</span><b aria-hidden="true">${mo.n}</b>${mo.shields ? `<span class="sh2" aria-hidden="true">🛡️${mo.shields > 1 ? '×' + mo.shields : ''}</span>` : ''}<span class="mt">${esc(momTxt)}</span>${srs(t('ui.momS', { n: mo.n, s: mo.shields }))}</p>
    ${L.chains.length ? chainRow(L.chains) : ''}
    ${f ? `<p class="fline${f.kind === 'trad' ? ' trad' : ''}"><span aria-hidden="true">${f.kind === 'trad' ? '🌿' : '📘'}</span> <span class="ft">${esc(t('fas.' + L.fact))}</span> <a class="src" href="${f.url}" target="_blank" rel="noopener" title="${esc(f.src)}" aria-label="${esc(t('ui.src4'))}: ${esc(f.src)}">${esc(t('ui.src4'))} ↗</a></p>` : ''}
    ${q ? (q.ans == null ? `<button type="button" class="quizc" id="quizBtn" aria-haspopup="dialog">❓ ${esc(t('ui.quiz4'))}</button>` : `<span class="quizc done" role="img" aria-label="${esc(q.opts[q.ans] === 0 ? t('ui.right') : t('ui.wrong', { a: t('q.' + q.id + '.o0') }))}">${q.opts[q.ans] === 0 ? '✓ ⚡' : '✗'}</span>`) : ''}`;
  const last = S.week + 1 >= S.T, dft = !last && S.week >= 1;
  setDock(`<div class="dockrow">${dft ? `<button class="ghost dftb" id="dftBtn">🌙<span class="dftl"> ${esc(t('ui.dft'))}</span></button>` : ''}<button class="cta${last ? ' green' : ''}" id="nextBtn">${esc(last ? t('ui.report') : t('ui.next4'))} ▶</button></div>`);
  const rp = $('#stage .res-plant');
  if (RM() || FAST) setPlant(rp, S); else { setPlant(rp, { p: L.before.p, vit: L.before.vit }); requestAnimationFrame(() => setTimeout(() => setPlant(rp, S), 260)); countUp($('#wbN'), w1, w0); }
}
function hideToast() { const el = $('#toast'); if (el) el.classList.remove('on'); }
function renderPlay() {
  hideToast(); show('#scr-play');
  const sp = $('#scr-play'); sp.dataset.v = S.phase;
  const st = $('#stage'); st.classList.remove('enter'); void st.offsetWidth; st.classList.add('enter');
  if (S.phase === 'event') renderEvent(); else if (S.phase === 'plan') renderPlan(); else if (S.phase === 'result') renderResult();
  topbar();
}
/* ---------- report card: big plant, score, three long-term scores, 2 buttons; everything else behind Details ---------- */
function radar(vals) {
  const n = 6, cx = 110, cy = 110, R = 76, pt = (i, r) => [cx + r * Math.sin(2 * Math.PI * i / n), cy - r * Math.cos(2 * Math.PI * i / n)];
  const grid = [0.25, 0.5, 0.75, 1].map(f => `<polygon points="${Array.from({ length: n }, (_, i) => pt(i, R * f).join(',')).join(' ')}" class="rg"/>`).join('');
  const shape = vals.map((v, i) => pt(i, R * v / 100).join(',')).join(' ');
  const labels = D.PILLARS.map((p, i) => { const [x, y] = pt(i, R + 22); return `<span class="rl" style="left:${(x / 2.2).toFixed(1)}%;top:${(y / 2.2).toFixed(1)}%;--c:${p.c}" aria-hidden="true">${p.e}<b>${Math.round(vals[i])}</b></span>`; }).join('');
  const dots = vals.map((v, i) => { const [x, y] = pt(i, R * v / 100); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="${D.PILLARS[i].c}"/>`; }).join('');
  return `<div class="radar"><svg viewBox="0 0 220 220" role="img" aria-label="${esc(t('ui.balance'))}: ${D.PILLARS.map((p, i) => t('ps.' + p.id) + ' ' + Math.round(vals[i])).join(', ')}">${grid}<polygon points="${shape}" class="rs"/>${dots}</svg>${labels}</div>`;
}
let endInfo = null;
function finishRecord() {
  const r = S.result, key = bestKey(S.mode), b = store.get(key), plays = ((b && b.plays) || 0) + 1;
  const rec = { score: r.total, grade: r.grade === 'E' ? '' : EN['g.' + r.grade], gk: r.grade, title: EN['ti.' + r.ti], mode: S.mode, date: new Date().toISOString().slice(0, 10), plays, seed: S.seed, v: 5 };
  const isBest = !b || r.total > b.score;
  store.set(key, isBest ? rec : Object.assign(b, { plays }));
  store.del(SAVE_KEY);
  endInfo = { isBest, prev: b ? b.score : null };
  queueCeleb(META.onRun(S, r));
}
const longChips = L => `<div class="longrow" role="list">${D.LONG.map(l => `<span class="lchip" role="listitem"><i aria-hidden="true">${l.e}</i><b>${L[l.id]}</b><small>${esc(t('lg.' + l.id))}</small></span>`).join('')}</div>`;
function renderEnd(keepFocus) {
  const r = S.result || (S.result = score(S)), [, emo] = D.TITLES[r.ti];
  if (!endInfo) endInfo = { isBest: false, prev: (store.get(bestKey(S.mode)) || {}).score };
  const C2 = 2 * Math.PI * 52, ring2 = `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="rt"/><circle cx="60" cy="60" r="52" class="rv" style="stroke-dasharray:${(C2 * r.total / 100).toFixed(1)} ${C2.toFixed(1)}"/></svg>`;
  const helped = r.helped.map(id => ['h' + id, `${HAB[id].e}<small>×${S.counts[id]}</small>`, t('hp.' + id), pill(HAB[id].p).c]);
  const chainsN = Object.values(r.chains).reduce((a, b) => a + b, 0);
  $('#scr-end').innerHTML = `<div class="end-hero">${bgHtml()}${plantSvg('end-plant')}<div class="score-ring">${ring2}<div class="sv"><b id="scoreN" aria-hidden="true">${r.total}</b><small aria-hidden="true">/100</small></div><span class="grade" aria-hidden="true">${esc(t('g.' + r.grade))}</span>${endInfo.isBest ? '<span class="nbx" aria-hidden="true">✨</span>' : ''}</div></div>
    <h1 class="etitle">${emo} ${esc(t('ti.' + r.ti))}</h1>
    <p class="sr">${esc(t('ui.report'))}. ${esc(t('ui.score'))}: ${r.total} ${esc(t('ui.outOf'))}, ${esc(t('g.' + r.grade))}${endInfo.isBest ? '. ' + esc(t('ui.newBest')) : ''}</p>
    ${longChips(r.long)}
    <div class="endbtns"><button class="cta" id="dftEndBtn">🌙 ${esc(t('ui.dft'))}</button><button class="ghost" id="againBtn">↻ ${esc(t('ui.again'))}</button></div>
    <p class="rdisc">⚕️ ${esc(t('ui.reportDisc'))}</p>
    <button class="link" id="detailsBtn" aria-expanded="${endOpen}" aria-controls="endMore">${esc(t('ui.details'))} ${endOpen ? '▴' : '▾'}</button>
    <div id="endMore" ${endOpen ? '' : 'hidden'}>
      <div class="echips">${endInfo.isBest ? `<span class="chip nb">✨ ${esc(t('ui.newBest'))}</span>` : endInfo.prev != null ? `<span class="chip">🏆 ${esc(t('ui.prevBest', { s: endInfo.prev }))}</span>` : ''}<span class="chip arch">${esc(t('ar.' + r.arch))}</span><span class="chip">🔥 ${r.momBest}</span><span class="chip">🌱 ${r.rooted.length}</span><span class="chip">🔗 ${chainsN}</span></div>
      <div class="card bal">${radar(r.vals)}<div class="subs"><span title="${esc(t('ui.pillars'))}"><i aria-hidden="true">🏛️</i><b>${r.pillarScore}</b><small>${esc(t('ui.pillarsS'))}</small></span><span title="${esc(t('ui.vitals'))}"><i aria-hidden="true">💓</i><b>${r.vitScore}</b><small>${esc(t('ui.vitalsS'))}</small></span><span title="${esc(t('ui.sustain'))}"><i aria-hidden="true">♻️</i><b>${r.sustain}</b><small>${esc(t('ui.sustainS'))}</small></span></div></div>
      <div class="card"><h2>📈 ${esc(t('ui.longH'))}</h2>${longRows(r.long)}<p class="tiny mut">${esc(t('ui.longNote'))}</p></div>
      <div class="card helped"><h2>✅ ${esc(t('ui.helped'))}</h2>${helped.length ? tipChips(helped, 'big') : `<div class="empty"><span class="ei" aria-hidden="true">🌱</span><p>${esc(t('ui.noHelped2'))}</p></div>`}</div>
      ${r.tips.length ? `<details class="card more"><summary><h2>💡 ${esc(t('ui.tipsS'))} <small>${r.tips.length}</small></h2></summary><ul>${r.tips.map(k => `<li>${esc(t('tip.' + k))}</li>`).join('')}</ul></details>` : ''}
      <details class="card more"><summary><h2>📘 ${esc(t('ui.facts'))} <small>${S.factsSeen.length}</small></h2></summary>${S.factsSeen.map(factCard).join('')}</details>
      <div class="endbtns"><button class="ghost" id="histBtn2">📊 ${esc(t('ui.history'))}</button><button class="ghost" id="otherBtn">${esc(t('ui.otherMode'))}</button></div>
      <p class="tiny mut center">${esc(t('ui.genpop'))}</p>
      ${discLine()}${footLinks()}
    </div>`;
  hideToast(); setDock(''); show('#scr-end'); topbar();
  setPlant($('#scr-end .plant'), S); if (!keepFocus) countUp($('#scoreN'), r.total); else $('#scoreN').textContent = r.total;
  if (!keepFocus && !RM() && !FAST && (endInfo.isBest || r.total >= 60)) setTimeout(confetti, 350);
}
function floatFx(id) {
  if (RM() || FAST || !S.plan.includes(id)) return; const b = document.querySelector(`#sheet:not(.hidden) [data-habit="${id}"]`) || document.querySelector(`#stage [data-habit="${id}"]`); if (!b) return;
  const h = HAB[id], r = b.getBoundingClientRect(), f = document.createElement('div'); f.className = 'floaty'; f.setAttribute('aria-hidden', 'true');
  f.textContent = Object.keys(h.fx).filter(k => PIDS.includes(k) && h.fx[k] > 0).map(k => pill(k).e).join('') + ' +'; f.style.left = (r.left + r.width / 2 - 24) + 'px'; f.style.top = (r.top + window.scrollY) + 'px';
  document.body.appendChild(f); setTimeout(() => f.remove(), 950);
}
function countUp(el, to, from = 0) { if (!el) return; if (RM() || FAST) { el.textContent = to; return; } const t0 = performance.now(), d = 900; const step = n => { const k = Math.min(1, (n - t0) / d); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
function confetti(n = 46) {
  if (RM() || FAST) return;
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  const pal = D.PILLARS.map(p => p.c).concat(['#f7c55c', '#ef7b5f']);
  for (let j = 0; j < n; j++) { const i = document.createElement('i'), a = Math.random() * Math.PI * 2, r = 90 + Math.random() * 180; i.style.cssText = `--c:${pal[j % pal.length]};--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r * .8 + 140}px;--r:${(Math.random() * 720 - 360) | 0}deg;--d:${(Math.random() * 140) | 0}ms`; box.appendChild(i); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 2000);
}
/* ---------- celebrations: milestone & pass unlocks queue up and show one at a time after the week's animation ---------- */
let celeb = [], celebT = 0;
function queueCeleb(list) { (list || []).forEach(x => celeb.push(x)); }
function runCeleb(delay) {
  clearTimeout(celebT);
  celebT = setTimeout(() => {
    if (sheetKind || !celeb.length || revealGo || chalBusy) return;
    const x = celeb.shift();
    if (x.kind === 'ms') return openUnlock(x.reward, `${D.MILESTONES.find(m => m.id === x.id).e} ${t('ms.' + x.id)}`);
    if (x.kind === 'root') { toast(t('ui.rootedT', { p: t('ps.' + x.p) })); sfx('milestone'); return runCeleb(1700); }
    if (x.kind === 'tier') {
      const head = t('ui.tierUp', { p: t('pass.' + x.pass), n: x.tier }), r = x.free || x.prem;
      if (r && r.cos) return openUnlock(r.cos, '🎟️ ' + head);
      toast(head + (r && r.quest ? ' · ' + t('ui.quest') : r && r.chal ? ' · ' + t('ui.newChal') : '')); sfx('milestone'); confetti(16); return runCeleb(1700);
    }
    runCeleb(0);
  }, delay == null ? 0 : delay);
}
function openUnlock(cosId, why) {
  const c = COS[cosId]; if (!c) return runCeleb(0);
  sfx('milestone'); buzz('success'); confetti(26);
  openSheet('unlock', `${sheetHead('ulT', `🎉 ${esc(t('ui.unlocked'))}`)}
    <p class="ulwhy">${esc(why)}</p>
    <div class="ulprev">${bgHtml(lookWith(cosId))}${plantSvg('ul-plant', 'ul', lookWith(cosId))}</div>
    <p class="ulname"><span aria-hidden="true">${c.e}</span> <b>${esc(t('cos.' + c.id))}</b> · <small>${esc(t('ui.freeForever'))}</small></p>
    <div class="endbtns"><button class="ghost" id="sheetX2">${esc(t('ui.notNow'))}</button><button class="cta" data-equip="${c.id}">${esc(t('ui.equip'))} ✓</button></div>`, 'ulT');
  fullPlant($('#sheetCard .plant'));
}
/* ---------- garden: equip cosmetics, see milestones ---------- */
function howGet(c) {
  const ms = D.MILESTONES.find(m => m.reward === c.id); if (ms) return t('ui.viaMs', { m: t('ms.' + ms.id) });
  for (const p of D.PASSES) { for (const [n, r] of Object.entries(p.free)) if (r.cos === c.id) return t('ui.viaPass', { p: t('pass.' + p.id), n }); for (const [n, r] of Object.entries(p.prem)) if (r.cos === c.id) return t('ui.viaPrem', { p: t('pass.' + p.id), n }); }
  return t('ui.viaShop');
}
function openGarden(keep) {
  const y = keep ? $('#sheetCard').scrollTop : 0, pv = META.premiumVisible(curMode()), eq = META.get().equip;
  const group = (type, label) => `<h3>${esc(label)}</h3><div class="cosgrid">${D.COSMETICS.filter(c => c.type === type && (pv || !c.premium || META.owns(c.id))).map(c => { const own = META.owns(c.id), on = eq[type] === c.id && own;
    return `<button type="button" class="cos${own ? '' : ' lockd'}${on ? ' on' : ''}" ${own ? `data-equip="${c.id}"` : `data-tip="c${c.id}" data-text="${esc(t('cos.' + c.id) + ' · ' + t('ui.howGet') + ': ' + howGet(c))}" aria-expanded="false"`} aria-pressed="${on}"><span class="ce" aria-hidden="true">${own ? c.e : '🔒'}</span><small>${esc(t('cos.' + c.id))}</small>${c.premium ? `<i class="ptag" aria-hidden="true">✦</i>` : ''}${srs(on ? t('ui.equipped') : own ? '' : t('ui.locked'))}</button>`; }).join('')}</div>`;
  const ms = META.get().ms;
  openSheet('garden', `${sheetHead('gdT', `🪴 ${esc(t('ui.garden'))}`)}
    <div class="ulprev sm">${bgHtml()}${plantSvg('gd-plant', 'gd')}</div>
    <div class="tipsw">${group('pot', t('ui.pots'))}${group('leaf', t('ui.leaves'))}${group('bg', t('ui.bgs'))}<p class="tipbub" role="status" hidden></p></div>
    <details class="panel"><summary><h3>🏅 ${esc(t('ui.milestones'))} <small>${Object.keys(ms).length}/${D.MILESTONES.length}</small></h3></summary><ul class="mslist">${D.MILESTONES.map(m => `<li class="${ms[m.id] ? 'ok' : ''}"><span aria-hidden="true">${ms[m.id] ? '✅' : m.e}</span> ${esc(t('ms.' + m.id))} <small>→ ${COS[m.reward].e} ${esc(t('cos.' + m.reward))}</small>${srs(ms[m.id] ? t('ui.done') : '')}</li>`).join('')}</ul></details>
    <p class="tiny mut">${esc(t('ui.storeNote'))}</p>`, 'gdT');
  fullPlant($('#sheetCard .plant')); $('#sheetCard').scrollTop = y;
}
/* ---------- seasonal passes: free track complete on its own; optional premium track is cosmetic / extra challenges ---------- */
let passSel = null;
function rewardIcon(r) { return !r ? '' : r.cos ? COS[r.cos].e : r.quest ? '📋' : r.chal ? '🎯' : ''; }
function rewardText(r) { return !r ? '' : r.cos ? t('cos.' + r.cos) : r.quest ? t('ui.quest') + ': ' + t('qu.' + r.quest) : r.chal ? t('ui.newChal') + ': ' + t('chal.' + r.chal + '.n') : ''; }
function openPass() {
  const fp = META.featured(), sel = META.PASS[passSel] || fp, ps = META.get().passes[sel.id], tier = META.tierOf(ps.xp), pv = META.premiumVisible(curMode()), prem = META.passPremium();
  const tiers = Array.from({ length: D.PASS_TIERS }, (_, i) => i + 1);
  const cell = (r, n, isPrem) => { const got = tier >= n && (!isPrem || prem); return r ? `<button type="button" class="tc${got ? ' got' : ''}${isPrem ? ' pr' : ''}" data-tip="t${sel.id}${n}${isPrem ? 'p' : ''}" data-text="${esc(t('ui.tier', { n }) + ': ' + rewardText(r) + (isPrem && !prem ? ' · ' + t('ui.premLocked') : ''))}" aria-expanded="false"><span aria-hidden="true">${isPrem && !prem ? '🔒' : rewardIcon(r)}</span>${srs(got ? t('ui.done') : '')}</button>` : `<span class="tc empty" aria-hidden="true"></span>`; };
  const toNext = tier >= D.PASS_TIERS ? t('ui.allTiers') : t('ui.xpTo', { n: (tier + 1) * D.PASS_XP - ps.xp });
  openSheet('pass', `${sheetHead('psT', `🎟️ ${esc(t('ui.passes'))}`)}
    <div class="ptabs" role="tablist">${[fp, ...D.PASSES.filter(x => x !== fp)].map(p => `<button type="button" role="tab" class="ptab" data-pass="${p.id}" aria-selected="${p.id === sel.id}">${p.e} ${esc(t('pass.' + p.id))}${p.id === fp.id ? ` <small>· ${esc(t('ui.featured'))}</small>` : ''}</button>`).join('')}</div>
    <p class="pmeta"><b>${esc(t('ui.tier', { n: tier }))}</b> · ${esc(t('ui.xp', { n: ps.xp }))} · <span class="mut">${esc(toNext)}</span></p>
    <div class="pbar big" aria-hidden="true"><i style="width:${Math.min(100, ps.xp / (D.PASS_TIERS * D.PASS_XP) * 100).toFixed(1)}%"></i></div>
    <div class="tipsw"><div class="track"><span class="tl">${esc(t('ui.free'))}</span><div class="tcells">${tiers.map(n => cell(sel.free[n], n, false)).join('')}</div></div>
    ${pv ? `<div class="track prem"><span class="tl">✦ ${esc(t('ui.prem'))}</span><div class="tcells">${tiers.map(n => cell(sel.prem[n], n, true)).join('')}</div></div>` : ''}
    <div class="tnums" aria-hidden="true">${tiers.map(n => `<i class="${tier >= n ? 'on' : ''}">${n}</i>`).join('')}</div><p class="tipbub" role="status" hidden></p></div>
    <p class="tiny">${esc(t('ui.passHow', { p: t('ps.' + sel.pillar) }))} ${esc(t('ui.passNote'))}</p>
    ${pv ? `<p class="premline">${META.edition() ? esc(t('ui.premEdition')) : prem ? '✦ ' + esc(t('ui.premOwned')) : `✦ ${esc(t('ui.premLocked'))}: ${esc(t('ui.premNote'))}${META.demoOn() ? ` <button class="ghost sm" data-buy="bundle.pass">${esc(t('ui.demoBuy'))}</button>` : ''}`}</p>` : ''}
    <button class="cta sheetcta" data-chal="${sel.challenge}">${CHAL[sel.challenge].e} ${esc(t('chal.' + sel.challenge + '.n'))} ▶</button>`, 'psT');
}
/* ---------- shop: cosmetic only, no prices, demo unlocks behind a feature flag + parental gate ---------- */
function openStore() {
  if (!META.storeVisible(curMode())) return;
  const demo = META.demoOn();
  openSheet('store', `${sheetHead('stT', `🛍️ ${esc(t('ui.store'))}`)}
    <p class="banner ${demo ? 'demo' : ''}">${esc(demo ? t('ui.demoLabel') : t('ui.storeOff'))}</p>
    <p class="tiny mut">${esc(t('ui.storeNote'))}</p>
    <ul class="slist">${D.STORE.map(id => { const isB = id === 'bundle.pass', c = COS[id], own = isB ? META.passPremium() : META.owns(id);
      return `<li><span class="se" aria-hidden="true">${isB ? '🎟️' : c.e}</span><span class="sn"><b>${esc(isB ? t('st.bundle.pass') : t('cos.' + id))}</b><small>${esc(isB ? t('st.bundle.pass.d') : t('ui.' + (c.type === 'pot' ? 'pots' : c.type === 'leaf' ? 'leaves' : 'bgs')))}</small></span>${own ? `<span class="owned">✓ ${esc(t('ui.owned'))}</span>` : demo ? `<button class="ghost sm" data-buy="${id}">${esc(t('ui.demoBuy'))}</button>` : isB ? '' : `<button class="ghost sm" data-preview="${id}">${esc(t('ui.preview'))}</button>`}</li>`; }).join('')}</ul>`, 'stT');
}
function openPreview(id) {
  openSheet('preview', `${sheetHead('pvT', `${esc(t('ui.preview'))}: ${esc(t('cos.' + id))}`)}<div class="ulprev">${bgHtml(lookWith(id))}${plantSvg('pv-plant', 'pv', lookWith(id))}</div><button class="cta sheetcta" id="backStore">← ${esc(t('ui.store'))}</button>`, 'pvT');
  fullPlant($('#sheetCard .plant'));
}
function gate(onOk, onNo) {
  if (WB && WB.settings && (WB.settings() || {}).pinHash) return WB.askPin(() => { WB.close(); onOk(); }, onNo);
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  openSheet('gate', `${sheetHead('gtT', `👪 ${esc(t('ui.gateT'))}`)}<form id="gateF"><label for="gateIn">${esc(t('ui.gateQ', { a, b }))}</label><input id="gateIn" inputmode="numeric" autocomplete="off" maxlength="3"><p class="gerr" role="alert"></p><button class="cta" type="submit">${esc(t('ui.gateOk'))}</button></form>`, 'gtT');
  const f = $('#gateF'); $('#gateIn').focus();
  f.onsubmit = ev => { ev.preventDefault(); if (+$('#gateIn').value === a * b) { closeHelp(true); onOk(); } else { f.querySelector('.gerr').textContent = t('ui.gateWrong'); buzz('warning'); } };
}
function demoBuy(id, back) {
  gate(() => { if (META.demoBuy(id)) { toast(t('ui.demoDone')); sfx('milestone'); } back(); }, back);
}
/* ---------- challenges: 7 quick days, seeded variety, stars + pass XP ---------- */
function openChalList() {
  const pv = META.premiumVisible(curMode()), rec = META.get().chal, sv = loadChal();
  openSheet('chal', `${sheetHead('chT', `🎯 ${esc(t('ui.chal'))}`)}<p class="tiny mut">${esc(t('ui.chalNote'))}</p>
    ${sv ? `<button class="cta sheetcta" id="chalResume">⏯ ${esc(t('ui.chalResume'))} · ${CHAL[sv.id].e} ${esc(t('ui.dayN', { n: sv.day + 1 }))}</button>` : ''}
    <ul class="clist">${D.CHALLENGES.filter(c => pv || !c.premium).map(c => { const ok = META.unlockedChallenge(c.id), r = rec[c.id];
      return `<li class="${ok ? '' : 'lockd'}"><span class="se" aria-hidden="true">${c.e}</span><span class="sn"><b>${esc(t('chal.' + c.id + '.n'))}</b><small>${esc(ok ? t('chal.' + c.id + '.d') : '✦ ' + rewardText({ chal: c.id }) + ' · ' + t('ui.premLocked'))}</small></span>${r ? `<span class="stars" aria-label="${esc(t('ui.bestStars') + ': ' + t('ui.stars', { n: r.best }))}">${'★'.repeat(r.best)}${'☆'.repeat(3 - r.best)}</span>` : ''}${ok ? `<button class="ghost sm" data-chal="${c.id}">${esc(t('ui.play'))} ▶</button>` : '<span aria-hidden="true">🔒</span>'}</li>`; }).join('')}</ul>`, 'chT');
}
function loadChal() { const c = store.get(CHAL_KEY); return c && c.v === 5 && !c.done && CHAL[c.id] ? c : null; }
function saveChal() { if (CH && !CH.done) store.set(CHAL_KEY, CH); else store.del(CHAL_KEY); }
function startChallenge(id, seed) {
  if (!META.unlockedChallenge(id)) return;
  closeHelp(true); S = null; CH = newChallenge(id, seed != null ? seed : (Date.now() ^ (Math.random() * 1e9)) >>> 0); saveChal();
  wbStart(); sfx('event'); renderChal(); focusH();
}
function renderChal(fb) {
  const C = CH, ch = CHAL[C.id]; show('#scr-chal');
  if (C.done) {
    const r = C.result;
    $('#scr-chal').innerHTML = `<div class="chend"><span class="bige" aria-hidden="true">${ch.e}</span><h2>${esc(r.complete ? t('ui.chalDone') : t('ui.chalTry'))}</h2>
      <p class="stars big" role="img" aria-label="${esc(t('ui.stars', { n: r.stars }))}">${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}</p>
      <p>${esc(t('ui.chalPts', { n: r.pts, m: r.max }))} · <b>${esc(t('ui.xpGain', { n: r.pts * 3 + (r.complete ? 20 : 0) }))}</b> 🎟️</p>
      <p class="tiny mut">${esc(t('ui.genpop'))}</p></div>`;
    setDock(`<div class="dockrow"><button class="ghost" id="chalAgain">↻ ${esc(t('ui.again'))}</button><button class="cta" id="chalHome">${esc(t('ui.done4'))} ✓</button></div>`);
    topbar(); return;
  }
  const card = dayCard(C, C.day), tw = C.cards[C.day].startsWith('tw:'), cid = card.id;
  $('#scr-chal').innerHTML = `<article class="ev chal" aria-labelledby="chT2"><div class="scene${tw ? ' twist' : ''}"><span class="orb o1" aria-hidden="true"></span><span class="ee" aria-hidden="true">${card.e}</span>${tw ? `<span class="daytag">${esc(t('ui.twist'))}</span>` : ''}${fb ? `<div class="reveal" role="status">${fb}</div>` : ''}</div>
    <p class="chday">${ch.e} ${esc(t('ui.dayN', { n: C.day + 1 }))}</p><h2 id="chT2">${esc(t('dc.' + cid + '.t'))}</h2>
    <div class="choices" role="group" aria-labelledby="chT2">${C.opts[C.day].map((oi, i) => `<button type="button" class="choice" data-day="${i}"><span>${esc(t('dc.' + cid + '.o' + oi))}</span></button>`).join('')}</div></article>`;
  setDock(''); topbar();
}
function pickChal(i) {
  if (chalBusy || !CH || CH.done) return;
  const v = pickDay(CH, i); if (v == null) return;
  const fb = v === 2 ? `🌟 ${t('ui.great')}` : v === 1 ? `👍 ${t('ui.okay')}` : `🌱 ${t('ui.notThis')}`;
  sfx(v === 2 ? 'good' : v === 1 ? 'select' : 'tap'); buzz(v === 2 ? 'success' : 'light'); announce(fb);
  if (CH.done) { store.del(CHAL_KEY); queueCeleb(META.onChallenge(CH)); }
  else saveChal();
  const b = document.querySelector(`[data-day="${i}"]`); if (b) b.classList.add('picked'); document.querySelectorAll('[data-day]').forEach(x => { if (x !== b) x.classList.add('away'); });
  const sc = document.querySelector('#scr-chal .scene'); if (sc && !FAST) { const rv = document.createElement('div'); rv.className = 'reveal'; rv.setAttribute('role', 'status'); rv.textContent = fb; sc.appendChild(rv); }
  const go = () => { chalBusy = false; renderChal(); focusH(); if (CH.done) { if (CH.result.complete) confetti(30); runCeleb(500); } };
  if (FAST) return go(); chalBusy = true; setTimeout(go, RM() ? 900 : 800);
}
/* ---------- cross-run progress (local only) ---------- */
function spark(runs) {
  if (runs.length < 2) return ''; const w = 260, h = 60, n = runs.length, x = i => (i / (n - 1) * (w - 10) + 5).toFixed(1), y = v => (h - 5 - v / 100 * (h - 10)).toFixed(1);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(t('ui.lastRuns'))}: ${runs.map(r => r.total).join(', ')}"><polyline points="${runs.map((r, i) => x(i) + ',' + y(r.total)).join(' ')}" fill="none" stroke="#1f7f70" stroke-width="2.5" stroke-linejoin="round"/>${runs.map((r, i) => `<circle cx="${x(i)}" cy="${y(r.total)}" r="3" fill="#ef7b5f"/>`).join('')}</svg>`;
}
const trendTxt = k => { const d = META.trend(k); return d > 0 ? t('ui.trendUp', { n: d }) : d < 0 ? t('ui.trendDn', { n: -d }) : t('ui.trendEq'); };
function openHistory() {
  const runs = META.history(), last = runs[runs.length - 1];
  openSheet('history', `${sheetHead('hiT', `📊 ${esc(t('ui.history'))}`)}
    ${!runs.length ? `<div class="empty"><span class="ei" aria-hidden="true">🌱</span><p>${esc(t('ui.noRuns'))}</p></div>` : `
    <p class="pmeta">${esc(t('ui.runsN', { n: META.get().runsTotal || runs.length }))} · 🏅 ${Object.keys(META.get().ms).length}/${D.MILESTONES.length}</p>
    <h3>${esc(t('ui.longH'))}</h3>${D.LONG.map(l => `<div class="prow lg"><span aria-hidden="true">${l.e}</span><span>${esc(t('lg.' + l.id))}<small class="lgd">${esc(t('lgd.' + l.id))}</small></span><span class="pbar" aria-hidden="true"><i style="width:${last.long[l.id]}%"></i></span><b>${last.long[l.id]}</b></div><p class="trend">${esc(trendTxt(l.id))}</p>`).join('')}
    <h3>${esc(t('ui.lastRuns'))}</h3>${spark(runs.slice(-10))}
    <ul class="runs">${runs.slice(-5).reverse().map(r => `<li><span aria-hidden="true">${D.MODES[r.mode].e}</span> ${esc(new Date(r.t).toLocaleDateString(LANG === 'en' ? 'en-IN' : LANG + '-IN'))} · <b>${r.total}</b> · ${esc(t('g.' + r.grade))} · 🔥${r.momBest}</li>`).join('')}</ul>`}
    <p class="rdisc">⚕️ ${esc(t('ui.reportDisc'))} ${esc(t('ui.genpop'))}</p><p class="tiny mut">${esc(t('ui.helpData'))}</p>
    ${META.edition() ? `<button class="ghost sheetcta" id="teachBtn">🧑‍🏫 ${esc(t('ui.teacher'))}</button>` : ''}`, 'hiT');
}
function openTeacher() {
  const s = META.teacherSummary(), na = t('ui.na'), row = (l, v) => `<tr><th scope="row">${esc(l)}</th><td>${v}</td></tr>`;
  openSheet('teacher', `${sheetHead('tsT', `🧑‍🏫 ${esc(t('ui.teacher'))}`)}<p class="tiny mut">${esc(t('ui.teacherNote'))}</p>
    <table class="tsum"><tbody>${row(t('ui.tRuns'), s.runs)}${row(t('ui.tModes'), Object.keys(D.MODES).map(m => `${D.MODES[m].e} ${s.byMode[m] || 0}`).join(' · '))}${row(t('ui.tAvg'), s.runs ? s.avgScore : na)}
    ${D.LONG.map(l => row(t('lg.' + l.id), s.runs ? s[l.id] : na)).join('')}${row(t('ui.tFacts'), s.facts)}${row(t('ui.tQuiz'), s.quizPct == null ? na : s.quizPct + '%')}${row(t('ui.tQuests'), s.quests)}${row(t('ui.tChal'), s.chal)}
    ${row(t('ui.tWeak'), s.runs ? `${pill(s.weakest.id).e} ${esc(t('ps.' + s.weakest.id))}` : na)}</tbody></table>
    <h3>${esc(t('ui.tPill'))}</h3>${D.PILLARS.map((p, i) => `<div class="prow" style="--c:${p.c}"><span aria-hidden="true">${p.e}</span><span>${esc(t('ps.' + p.id))}</span><span class="pbar" aria-hidden="true"><i style="width:${s.pillars[i].avg}%"></i></span><b>${s.runs ? s.pillars[i].avg : na}</b></div>`).join('')}
    <p class="rdisc">⚕️ ${esc(t('ui.reportDisc'))}</p><button class="cta sheetcta" id="printBtn">🖨️ ${esc(t('ui.print'))}</button>`, 'tsT');
}
/* ---------- grown-ups (behind PIN or a simple gate) ---------- */
function openGrown() {
  const f = META.get().flags;
  openSheet('grown', `${sheetHead('grT', `👪 ${esc(t('ui.grownT'))}`)}
    <label class="tog"><input type="checkbox" data-flag="premiumSchool" ${f.premiumSchool ? 'checked' : ''}><span>${esc(t('ui.premSchool'))}</span></label>
    <label class="tog"><input type="checkbox" data-flag="demo" ${f.demo ? 'checked' : ''}><span>${esc(t('ui.demoFlag'))}</span></label>
    <label class="tog"><input type="checkbox" data-flag="edition" ${f.edition ? 'checked' : ''}><span>${esc(t('ui.editionFlag'))}</span></label>
    ${WB ? `<button class="ghost sheetcta" id="limitsBtn">⏱️ ${esc(t('ui.limits'))}</button>` : ''}
    ${f.edition ? `<button class="ghost sheetcta" id="teachBtn">🧑‍🏫 ${esc(t('ui.teacher'))}</button>` : ''}
    <p class="tiny mut">${esc(t('ui.grownNote'))} ${esc(t('ui.helpData'))}</p>`, 'grT');
}
/* ---------- done for today: real-world quest card (charter) ---------- */
function dftQuests() {
  const vals = S ? S.p : (() => { const r = META.history().slice(-1)[0]; return r ? Object.fromEntries(PIDS.map((k, i) => [k, r.vals[i]])) : null; })();
  const order = vals ? PIDS.slice().sort((a, b) => vals[a] - vals[b]) : ['sleep', 'move', 'food', 'calm', 'habit', 'care'];
  const seedN = (S ? S.week : META.get().weeks) | 0, out = [];
  order.slice(0, 3).forEach((k, i) => { const l = D.QUESTS[k]; out.push(l[(seedN + i) % l.length]); });
  D.PASSES.forEach(p => { const tier = META.tierOf(META.get().passes[p.id].xp); Object.entries(p.free).forEach(([n, r]) => { if (r.quest && tier >= +n) { const q = D.QUESTS.pass.find(x => x.id === r.quest); if (q && out.length < 5) out.push(q); } }); });
  return out;
}
function doneForToday() {
  save(); const qs = dftQuests(), done = ids => { (ids || []).forEach(id => queueCeleb(META.onQuest(id))); S = null; renderTitle(); focusH(); toast(t('ui.bye')); runCeleb(1800); };
  if (WB && WB.doneForToday) return WB.doneForToday({ title: t('ui.dftT'), lines: [t('ui.dftL')], actions: qs.map(q => ({ id: q.id, label: `${q.e} ${t('qu.' + q.id)}` })), onClose: done });
  openSheet('dft', `${sheetHead('dfT', `🌙 ${esc(t('ui.dftT'))}`)}<p>${esc(t('ui.dftL'))}</p><div class="qpick">${qs.map(q => `<label class="tog"><input type="checkbox" value="${q.id}"><span>${q.e} ${esc(t('qu.' + q.id))}</span></label>`).join('')}</div><button class="cta sheetcta" id="dftOk">${esc(t('ui.done4'))} ✓</button>`, 'dfT');
  $('#dftOk').onclick = () => { const ids = [...document.querySelectorAll('.qpick input:checked')].map(x => x.value).slice(0, 3); closeHelp(true); done(ids); };
}
/* ---------- help ---------- */
function openHelp() {
  const srcs = [...new Map(D.FACTS.map(f => [f.src, f.url])).entries()];
  openSheet('help', `${sheetHead('helpT', esc(t('ui.helpH1')))}
    ${IN_APP ? '' : `<div class="panel"><h3>${esc(t('ui.language'))}</h3>${langPicker()}</div>`}
    <div class="panel"><p>${t('ui.h4a')}</p><p>${t('ui.h4b')}</p><p>${t('ui.h4c')}</p><p>${t('ui.h4d')}</p></div>
    <div class="panel"><h3>${esc(t('ui.helpPil'))}</h3><ul>${D.PILLARS.map(p => `<li><b>${p.e} ${esc(t('p.' + p.id))}</b>: ${esc(t('pt.' + p.id))}</li>`).join('')}</ul><p class="tiny">${esc(t('ui.helpPilNote'))}</p></div>
    <div class="panel"><h3>🔥 ${esc(t('ui.helpH9'))}</h3><p>${t('ui.h4e')}</p><p>${t('ui.h4f')}</p><p>${t('ui.h4g')}</p><ul>${D.LONG.map(l => `<li>${l.e} <b>${esc(t('lg.' + l.id))}</b>: ${esc(t('lgd.' + l.id))}</li>`).join('')}</ul></div>
    <div class="panel"><h3>${esc(t('ui.helpH2'))}</h3><ul>${t('ui.helpI')}</ul></div>
    <div class="panel"><h3>${esc(t('ui.helpH3'))}</h3><ul>${Object.keys(D.MODES).map(m => `<li><b>${D.MODES[m].e} ${esc(t('mode.' + m + '.name'))}</b> (${esc(t('mode.' + m + '.age'))}, ${esc(t('ui.weeks', { n: D.MODES[m].T }))}): ${esc(t('mode.' + m + '.tag'))}</li>`).join('')}</ul></div>
    <div class="panel"><h3>🎟️ ${esc(t('ui.helpH10'))}</h3><p>${esc(t('ui.helpPass'))}</p><p>${esc(t('ui.helpData'))}</p></div>
    <div class="panel"><h3>🌿 ${esc(t('ui.helpH4'))}</h3><p>${t('ui.helpTrad')}</p><p class="warn">${t('ui.helpHerb')}</p><details><summary>${esc(t('ui.season'))}</summary><ul>${D.RITU.map(r => `<li>${r.e} <b>${esc(t('ritu.' + r.id))}</b>: ${esc(t('rtip.' + r.id))}</li>`).join('')}</ul></details><details><summary>${esc(t('ui.helpH8'))}</summary><dl class="gloss">${t('ui.gloss')}</dl></details></div>
    <div class="panel"><h3>📘 ${esc(t('ui.helpH5'))}</h3><p>${esc(t('ui.helpSep'))}</p><p>${esc(t('ui.pointsNote'))}</p></div>
    <div class="panel"><h3>⚕️ ${esc(t('ui.helpH6'))}</h3><p>${t('ui.helpDisc')}</p><p>${esc(t('ui.disc'))}</p></div>
    <details class="panel"><summary><h3>${esc(t('ui.helpH7'))}</h3></summary><ul class="srcs">${srcs.map(([s, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(s)}</a></li>`).join('')}</ul></details>
    ${footLinks()}`, 'helpT');
}
function closeHelp(silent) {
  const k = sheetKind; sheetKind = null; $('#sheet').classList.add('hidden'); document.body.style.overflow = '';
  if (silent === true) return;
  if (k === 'quiz' && S && S.phase === 'result') { renderResult(); const n = $('#nextBtn'); if (n) n.focus({ preventScroll: true }); }
  else if (k === 'more') { const m = $('#moreBtn'); if (m) m.focus({ preventScroll: true }); }
  else if (k === 'plant') $('#plantBtn').focus({ preventScroll: true });
  if (['unlock', 'garden', 'store', 'grown', 'gate', 'preview'].includes(k)) { refreshPlants(); if (!$('#scr-title').hidden) renderTitle(); }
  runCeleb(250);
}
function refreshPlants() {
  if (!$('#scr-play').hidden && S && S.phase === 'result') { const rp = $('#stage .rplant'); if (rp) { rp.innerHTML = bgHtml() + plantSvg('res-plant', 'rp'); setPlant(rp.querySelector('.plant'), S); } }
  if (!$('#scr-end').hidden && S) renderEnd(true);
  topbar();
}
function confirmNew(onOk) {
  const r = loadSave(); if (!r) return onOk();
  openSheet('confirm', `<div class="sh"><h2 id="cnT">${esc(t('ui.newConfirm'))}</h2></div><p>${esc(t('ui.newConfirmP', { l: saveLabel(r.S) }))}</p><div class="endbtns"><button class="ghost" id="cnNo">${esc(t('ui.cancel'))}</button><button class="cta" id="cnYes">${esc(t('ui.startNew'))}</button></div>`, 'cnT');
  $('#cnNo').onclick = () => closeHelp(); $('#cnYes').onclick = () => { closeHelp(true); store.del(SAVE_KEY); onOk(); };
}

/* ================= app layer: flow, autosave, wellbeing guard, events ================= */
let wbOn = false;
function wbStart() { if (!WB) return true; if (S) WB.setProfile(wbProfile(S.mode)); if (wbOn) return true; wbOn = true; return WB.start(); }
function save() { if (S && !S.over) store.set(SAVE_KEY, { v: 5, t: Date.now(), S }); }
function resetUi() { storyOpen = false; picks = null; endOpen = false; }
function start(m, seed) {
  mode = m; store.set(LAST_MODE, m); endInfo = null; resetUi(); CH = null;
  S = newGame(m, seed != null ? seed : (Date.now() ^ (Math.random() * 1e9)) >>> 0);
  save(); if (WB) WB.setProfile(wbProfile(m)); wbStart(); sfx('event'); renderPlay(); focusH(); announce(t('ev.' + S.event + '.t'));
}
function resume(rec) {
  S = rec.S; mode = S.mode; endInfo = null; resetUi(); CH = null; if (WB) WB.setProfile(wbProfile(S.mode)); wbStart(); renderPlay(); focusH();
  toast(t('ui.welcome', { m: t('mode.' + S.mode + '.name'), n: S.week + 1, T: S.T }));
}
let toastT = 0;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1600); announce(msg); }
function act(fn) { if (busy) return; fn(); }
function doEndWeek() {
  const w0 = wellbeing(S), r = endWeek(S); if (!r) return;
  const w1 = wellbeing(S), out = META.onWeek(S, r);
  (r.newlyRooted || []).forEach(k => out.unshift({ kind: 'root', p: k }));
  save(); const good = w1 >= w0; sfx(good ? 'good' : 'bad'); buzz(good ? 'success' : 'warning'); renderPlay(); focusH();
  announce(t('ui.recapS', { n: S.week + 1 }) + '. ' + t('ui.wb') + ' ' + w1 + '. ' + t('mom.' + r.mom, { n: r.momN }) + (r.chains.length ? '. ' + t('ui.chain') + ': ' + t('ch.' + r.chains[0]) : ''));
  if (r.chains.length) sfx('milestone');
  if (w1 >= 66 && w0 < 66 && !S.flags.bloom) { S.flags.bloom = 1; save(); out.unshift({ kind: 'toast', msg: '🌸 ' + t('ui.bloom') }); }
  if (r.mom === 'bal' && r.momN >= 3 && r.momN % 3 === 0) confetti(24);
  queueCeleb(out.filter(x => x.kind !== 'toast')); const tt = out.find(x => x.kind === 'toast'); if (tt) toast(tt.msg);
  runCeleb(FAST ? 0 : r.chains.length ? 2200 : 1400);
}
function goHome() { if (S && !S.over) save(); if (CH) saveChal(); S = null; CH = null; renderTitle(); focusH(); }
document.addEventListener('click', e => {
  if (revealGo && e.target.closest('#scr-play')) { e.preventDefault(); return revealGo(); }
  const el = e.target.closest('button,[data-lang]'); if (!el) return;
  if (el.dataset.lang) { if (HAS_HRS) HRS.setLang(el.dataset.lang); else { try { localStorage.setItem('hrs-lang', el.dataset.lang); } catch (x) {} } setLang(el.dataset.lang); return; }
  if (el.dataset.tip) return toggleTip(el);
  if (el.dataset.mode) return act(() => { sfx('select'); buzz('light'); confirmNew(() => start(el.dataset.mode)); });
  if (el.dataset.equip) { if (META.equip(el.dataset.equip)) { sfx('select'); buzz('light'); announce(t('ui.equipped') + ': ' + t('cos.' + el.dataset.equip)); } if (sheetKind === 'garden') { openGarden(true); refreshPlants(); return; } return closeHelp(); }
  if (el.dataset.pass) { passSel = el.dataset.pass; sfx('tap'); openPass(); const b = document.querySelector(`[data-pass="${passSel}"]`); if (b) b.focus(); return; }
  if (el.dataset.chal) { sfx('select'); return startChallenge(el.dataset.chal); }
  if (el.dataset.buy) { const id = el.dataset.buy, back = sheetKind === 'pass' ? openPass : openStore; return demoBuy(id, back); }
  if (el.dataset.preview) { sfx('tap'); return openPreview(el.dataset.preview); }
  if (el.dataset.day !== undefined) return pickChal(+el.dataset.day);
  switch (el.id) {
    case 'contBtn': { const r = loadSave(); return r ? resume(r) : renderTitle(); }
    case 'helpBtn': sfx('tap'); return openHelp();
    case 'homeBtn': if (!$('#scr-title').hidden) return; e.preventDefault(); return goHome();
    case 'sheetX': case 'sheetDone': case 'sheetX2': return closeHelp();
    case 'chalBtn': sfx('tap'); return openChalList();
    case 'passBtn': sfx('tap'); passSel = null; return openPass();
    case 'gardenBtn': sfx('tap'); return openGarden();
    case 'histBtn': case 'histBtn2': sfx('tap'); return openHistory();
    case 'storeBtn': sfx('tap'); return openStore();
    case 'teachBtn': sfx('tap'); return openTeacher();
    case 'printBtn': return window.print();
    case 'backStore': return openStore();
    case 'grownBtn': sfx('tap'); return WB ? WB.askPin(() => { WB.close(); openGrown(); }, () => {}) : openGrown();
    case 'limitsBtn': closeHelp(true); return WB.openParentPanel();
    case 'chalResume': { const c = loadChal(); if (c) { closeHelp(true); S = null; CH = c; wbStart(); renderChal(); focusH(); } return; }
    case 'chalAgain': return startChallenge(CH.id);
    case 'chalHome': CH = null; return goHome();
    case 'dftBtn': case 'dftEndBtn': sfx('tap'); return doneForToday();
  }
  if (!S) return;
  if (el.id === 'plantBtn') { sfx('tap'); buzz('light'); return openPlant(); }
  if (el.id === 'storyBtn') { if (busy) return; storyOpen = !storyOpen; sfx('tap'); buzz('light'); $('#evStory').hidden = !storyOpen; el.setAttribute('aria-expanded', storyOpen); return; }
  if (el.dataset.choice !== undefined && S.phase === 'event') { if (el.disabled) return; return commitChoice(+el.dataset.choice); }
  if (el.dataset.habit) return doToggle(el.dataset.habit);
  if (el.id === 'moreBtn') { sfx('tap'); return openMore(); }
  if (el.id === 'endBtn') return act(doEndWeek);
  if (el.id === 'quizBtn') { sfx('tap'); return openQuiz(); }
  if (el.dataset.quiz !== undefined) { const ok = answerQuiz(S, +el.dataset.quiz); if (ok == null) return; queueCeleb(META.onQuiz(ok)); sfx(ok ? 'milestone' : 'bad'); buzz(ok ? 'success' : 'warning'); save(); openQuiz(); const d = $('#sheetDone'); if (d) d.focus({ preventScroll: true }); if (ok) confetti(18); return; }
  if (el.id === 'nextBtn') return act(() => { clearTimeout(celebT); nextWeek(S); resetUi(); if (S.phase === 'end') { finishRecord(); sfx('end'); buzz('success'); renderEnd(); focusH(); runCeleb(FAST ? 0 : 1600); return; } save(); sfx('event'); renderPlay(); focusH(); announce(t('ev.' + S.event + '.t')); runCeleb(400); });
  if (el.id === 'againBtn') return confirmNew(() => start(S.mode));
  if (el.id === 'detailsBtn') { endOpen = !endOpen; sfx('tap'); renderEnd(true); $('#detailsBtn').focus({ preventScroll: true }); return; }
  if (el.id === 'otherBtn') { S = null; renderTitle(); focusH(); return; }
});
document.addEventListener('change', e => {
  const f = e.target.dataset && e.target.dataset.flag; if (!f) return;
  META.setFlag(f, e.target.checked); toast(t('ui.saved')); openGrown(); renderTitle();
});
document.addEventListener('keydown', e => {
  if (!$('#sheet').classList.contains('hidden')) { if (e.key === 'Escape') closeHelp(); return; }
  if (e.target.closest('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (CH && !$('#scr-chal').hidden && !CH.done && /^[1-3]$/.test(e.key)) { e.preventDefault(); return pickChal(+e.key - 1); }
  if (!S) return;
  if (revealGo && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return revealGo(); }
  if (S.phase === 'event' && /^[1-3]$/.test(e.key)) { const b = document.querySelector(`[data-choice="${+e.key - 1}"]`); if (b && !b.disabled) { e.preventDefault(); commitChoice(+e.key - 1); } }
  else if (S.phase === 'plan' && /^[1-4]$/.test(e.key) && $('#scr-end').hidden) { const b = document.querySelectorAll('#stage .tile')[+e.key - 1]; if (b) { e.preventDefault(); doToggle(b.dataset.habit); } }
  else if (e.key === 'Enter' && (document.activeElement === document.body || /^H[12]$/.test(document.activeElement.tagName))) { const b = $('#endBtn') || $('#nextBtn'); if (b) { e.preventDefault(); b.click(); } }
});
$('#sheet').addEventListener('click', e => { if (e.target === $('#sheet')) closeHelp(); });
window.addEventListener('resize', fitDock);
if (window.ResizeObserver) new ResizeObserver(fitDock).observe(document.getElementById('dock'));
if (HAS_HRS) {
  HRS.dialog({ overlay: $('#sheet'), box: $('#sheetCard'), isOpen: () => !$('#sheet').classList.contains('hidden'), isDismissible: () => sheetKind !== 'gate', close: closeHelp });
  HRS.onBack(() => { if ((S && !$('#scr-play').hidden) || (CH && !$('#scr-chal').hidden)) { goHome(); return true; } return false; });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); saveChal(); } });
window.addEventListener('pagehide', () => { save(); saveChal(); });
/* language */
function rerender() {
  document.documentElement.lang = LANG;
  const k = sheetKind;
  if (!$('#scr-chal').hidden && CH) renderChal(); else if (!S || !$('#scr-title').hidden) renderTitle(); else if (S.phase === 'end') renderEnd(true); else renderPlay();
  const re = { help: openHelp, plant: () => S && openPlant(), more: () => S && S.phase === 'plan' && openMore(true), quiz: () => S && openQuiz(), garden: () => openGarden(true), pass: openPass, store: openStore, chal: openChalList, history: openHistory, teacher: openTeacher, grown: openGrown }[k];
  if (re) re();
  if (WB && WB.langChanged) try { WB.langChanged(); } catch (x) {}
}
function setLang(l) { l = LANGS.includes(l) ? l : 'en'; if (l === LANG && document.documentElement.lang === l) return; LANG = l; rerender(); }
window.addEventListener('hrs-lang-change', e => setLang(e.detail && e.detail.lang));
window.addEventListener('storage', e => { if (e.key === 'hrs-lang') setLang(String(e.newValue || 'en').replace(/"/g, '')); });

/* test hooks */
window.__oyh = { get S() { return S; }, get CH() { return CH; }, get phase() { return S ? S.phase : 'title'; },
  get view() { return !$('#scr-chal').hidden ? 'chal' : $('#scr-end').hidden ? ($('#scr-play').hidden ? 'title' : $('#scr-play').dataset.v) : 'end'; },
  get sheet() { return sheetKind; }, get celeb() { return celeb.length; },
  start, choose: i => commitChoice(i), get picks() { return picks; }, t, get lang() { return LANG; }, setLang, SAVE_KEY, bestKey, TUT_KEY, CHAL_KEY, loadSave, wellbeing: () => S && wellbeing(S), cost: id => S && habitCost(S, HAB[id]),
  meta: META, wb: WB, startChallenge, pickChal, closeSheet: () => closeHelp(), doneForToday,
  open: n => ({ pass: openPass, store: openStore, garden: openGarden, history: openHistory, teacher: openTeacher, grown: openGrown, chal: openChalList, help: openHelp, plant: openPlant })[n](), unlock: (id, why) => openUnlock(id, why || '') };

/* boot */
LANG = readLang(); document.documentElement.lang = LANG;
if (FAST) document.documentElement.classList.add('fast');
{ const r = store.get(SAVE_KEY); if (r && r.v !== 5) store.del(SAVE_KEY); }
if (QS.get('new')) store.del(SAVE_KEY);
if (QS.has('notour')) store.set(TUT_KEY, { e: 1, p: 1 });
if (WB) WB.init({ gameId: 'optimise-your-health', profile: wbProfile(store.get(LAST_MODE) || 'college'), langs: LANGS, getLang: () => LANG, defaults: { limitChild: 25 }, onExit: () => { location.href = '../../index.html'; } });
const qm = QS.get('mode'), qc = QS.get('chal');
if (qm && D.MODES[qm]) start(qm, QS.get('seed') ? +QS.get('seed') : undefined);
else if (qc && CHAL[qc]) startChallenge(qc, QS.get('seed') ? +QS.get('seed') : undefined);
else if (QS.get('continue') && loadSave()) resume(loadSave());
else { renderTitle(); if (WB && WB.showFollowUp) try { WB.showFollowUp(() => {}); } catch (x) {} }
})();
