// The training plan. Edit this file to change exercises.
//
// step: how many kg to add when you are ready for more weight
// type: 'weight' (kg + reps), 'body' (reps only), 'time' (seconds only)

const EXERCISES = {
  legpress:  { name: 'Leg press', muscle: 'Legs', type: 'weight', step: 5,
    how: 'Feet shoulder-width on the platform. Lower until your knees are at about 90°, then push through your whole foot.',
    avoid: 'Do not lock your knees hard at the top or let your lower back lift off the pad.' },
  chestpress:{ name: 'Machine chest press', muscle: 'Chest', type: 'weight', step: 2.5,
    how: 'Set the seat so the handles are level with mid-chest. Push forward, then return slowly.',
    avoid: 'Do not shrug your shoulders up towards your ears.' },
  row:       { name: 'Seated cable row', muscle: 'Back', type: 'weight', step: 2.5,
    how: 'Sit tall and pull the handle to your stomach. Squeeze your shoulder blades together for a moment.',
    avoid: 'Do not swing your upper body to move the weight.' },
  shoulder:  { name: 'Dumbbell shoulder press', muscle: 'Shoulders', type: 'weight', step: 1, per: 'per dumbbell',
    how: 'Sit with your back supported. Press from ear height until your arms are almost straight.',
    avoid: 'Do not arch your lower back away from the bench.' },
  plank:     { name: 'Plank', muscle: 'Core', type: 'time',
    how: 'Forearms on the floor, body in one straight line. Squeeze your glutes and keep breathing.',
    avoid: 'Do not let your hips sag. Stop the set when they do.' },

  goblet:    { name: 'Goblet squat', muscle: 'Legs', type: 'weight', step: 2,
    how: 'Hold one dumbbell against your chest. Sit down between your knees, chest up, then stand.',
    avoid: 'Do not let your knees fall inward or your heels lift.' },
  pulldown:  { name: 'Lat pulldown', muscle: 'Back', type: 'weight', step: 2.5,
    how: 'Grip slightly wider than your shoulders. Pull the bar to your upper chest, elbows down.',
    avoid: 'Do not pull the bar behind your neck.' },
  incline:   { name: 'Incline dumbbell press', muscle: 'Chest', type: 'weight', step: 1, per: 'per dumbbell',
    how: 'Bench at about 30°. Lower the dumbbells beside your upper chest, then press up.',
    avoid: 'Do not flare your elbows straight out to the sides.' },
  rdl:       { name: 'Romanian deadlift', muscle: 'Hamstrings', type: 'weight', step: 2, per: 'per dumbbell',
    how: 'Dumbbells close to your legs. Push your hips back with a flat back until your hamstrings stretch, then stand.',
    avoid: 'Do not round your back. Stay light until the movement feels natural.' },
  deadbug:   { name: 'Dead bug', muscle: 'Core', type: 'body',
    how: 'Lie on your back, arms and knees up. Lower the opposite arm and leg slowly. One rep is both sides.',
    avoid: 'Do not let your lower back lift off the floor.' },

  legcurl:   { name: 'Leg curl machine', muscle: 'Hamstrings', type: 'weight', step: 2.5,
    how: 'Line your knees up with the machine’s pivot. Curl the pad towards you, return over two seconds.',
    avoid: 'Do not let the weight stack drop between reps.' },
  split:     { name: 'Split squat', muscle: 'Legs', type: 'body',
    how: 'One foot well in front of the other. Lower straight down, then stand. Do all reps on each leg.',
    avoid: 'Do not push off the back foot. Hold a rack if you lose balance.' },
  dbrow:     { name: 'One-arm dumbbell row', muscle: 'Back', type: 'weight', step: 2,
    how: 'One hand and knee on a bench. Pull the dumbbell towards your hip. Do all reps on each side.',
    avoid: 'Do not twist your torso as you pull.' },
  lateral:   { name: 'Lateral raise', muscle: 'Shoulders', type: 'weight', step: 1, per: 'per dumbbell',
    how: 'Slight bend in the elbows. Raise your arms out to shoulder height and lower slowly.',
    avoid: 'Do not swing. If you have to, the weight is too heavy.' },
  curl:      { name: 'Dumbbell biceps curl', muscle: 'Biceps', type: 'weight', step: 1, per: 'per dumbbell',
    how: 'Elbows by your sides, palms up. Curl, pause, lower all the way.',
    avoid: 'Do not let your elbows drift forward.' },
  pushdown:  { name: 'Triceps pushdown', muscle: 'Triceps', type: 'weight', step: 2.5,
    how: 'Elbows fixed by your sides. Push the cable down until your arms are straight.',
    avoid: 'Do not lean your bodyweight over the handle.' }
};

const WORKOUTS = [
  { id: 'A', name: 'Full Body A', focus: 'Push and legs', items: ['legpress', 'chestpress', 'row', 'shoulder', 'plank'] },
  { id: 'B', name: 'Full Body B', focus: 'Back and hips', items: ['goblet', 'pulldown', 'incline', 'rdl', 'deadbug'] },
  { id: 'C', name: 'Full Body C', focus: 'Arms and balance', items: ['legcurl', 'split', 'dbrow', 'lateral', 'curl', 'pushdown'] }
];

const GOALS = {
  muscle:   { name: 'Build muscle', sets: 3, low: 8,  high: 12, rest: 90,  note: '3 sets of 8–12 reps' },
  strength: { name: 'Get stronger', sets: 4, low: 6,  high: 8,  rest: 150, note: '4 sets of 6–8 reps' },
  fitness:  { name: 'General fitness', sets: 3, low: 12, high: 15, rest: 60, note: '3 sets of 12–15 reps' }
};

const TIME_RANGE = { low: 20, high: 45 }; // seconds, for 'time' exercises
