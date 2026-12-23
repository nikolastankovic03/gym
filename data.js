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
    avoid: 'Do not lean your bodyweight over the handle.' },

  fly:       { name: 'Pec deck fly', muscle: 'Chest', type: 'weight', step: 2.5,
    how: 'Set the handles level with mid-chest. Bring your arms together in a wide arc, pause, and open slowly.',
    avoid: 'Do not let the weight pull your arms far behind your body.' },
  facepull:  { name: 'Face pull', muscle: 'Rear shoulders', type: 'weight', step: 2.5,
    how: 'Rope at face height. Pull it towards your forehead with your elbows high and hands apart.',
    avoid: 'Do not lean back to move the weight. Keep it light.' },
  hammer:    { name: 'Hammer curl', muscle: 'Biceps', type: 'weight', step: 1, per: 'per dumbbell',
    how: 'Hold the dumbbells with palms facing each other. Curl up with elbows by your sides, lower slowly.',
    avoid: 'Do not swing your body to start the rep.' },
  overhead:  { name: 'Overhead triceps extension', muscle: 'Triceps', type: 'weight', step: 1,
    how: 'Sit and hold one dumbbell overhead with both hands. Lower it behind your head, then straighten your arms.',
    avoid: 'Do not arch your lower back or let your elbows spread wide.' },

  legext:    { name: 'Leg extension', muscle: 'Front thighs', type: 'weight', step: 2.5,
    how: 'Line your knees up with the machine’s pivot. Straighten your legs, pause, and lower slowly.',
    avoid: 'Do not kick the weight up. Go lighter if your knees hurt.' },
  calf:      { name: 'Calf raise machine', muscle: 'Calves', type: 'weight', step: 5,
    how: 'Balls of your feet on the edge. Lower your heels for a stretch, then rise as high as you can.',
    avoid: 'Do not bounce at the bottom.' },
  hipthrust: { name: 'Hip thrust', muscle: 'Glutes', type: 'weight', step: 5,
    how: 'Upper back on a bench, padded weight over your hips. Push through your heels until your body is flat like a table.',
    avoid: 'Do not over-arch your lower back at the top.' },
  backext:   { name: 'Back extension', muscle: 'Lower back', type: 'body',
    how: 'Hips on the pad. Bend forward with a flat back, then rise until your body is in a straight line.',
    avoid: 'Do not lean back past the straight line.' },
  crunch:    { name: 'Cable crunch', muscle: 'Core', type: 'weight', step: 2.5,
    how: 'Kneel and hold the rope beside your head. Curl your ribs towards your hips, then return slowly.',
    avoid: 'Do not pull with your arms or sit back on your heels.' }
};

// kind: 'full', 'upper' or 'lower'. Workouts of the same kind take turns.
const WORKOUTS = [
  { id: 'A', kind: 'full', name: 'Full Body A', focus: 'Push and legs', items: ['legpress', 'chestpress', 'row', 'shoulder', 'plank'] },
  { id: 'B', kind: 'full', name: 'Full Body B', focus: 'Back and hips', items: ['goblet', 'pulldown', 'incline', 'rdl', 'deadbug'] },
  { id: 'C', kind: 'full', name: 'Full Body C', focus: 'Arms and balance', items: ['legcurl', 'split', 'dbrow', 'lateral', 'curl', 'pushdown'] },
  { id: 'U1', kind: 'upper', name: 'Upper Body A', focus: 'Chest, back and arms', items: ['chestpress', 'row', 'shoulder', 'pulldown', 'curl', 'pushdown'] },
  { id: 'U2', kind: 'upper', name: 'Upper Body B', focus: 'Chest, shoulders and arms', items: ['incline', 'dbrow', 'fly', 'facepull', 'hammer', 'overhead'] },
  { id: 'L1', kind: 'lower', name: 'Lower Body A', focus: 'Thighs, calves and core', items: ['legpress', 'rdl', 'legext', 'calf', 'plank'] },
  { id: 'L2', kind: 'lower', name: 'Lower Body B', focus: 'Glutes, hamstrings and core', items: ['hipthrust', 'goblet', 'legcurl', 'backext', 'crunch'] }
];

const GOALS = {
  muscle:   { name: 'Build muscle', sets: 3, low: 8,  high: 12, rest: 90,  note: '3 sets of 8–12 reps' },
  strength: { name: 'Get stronger', sets: 4, low: 6,  high: 8,  rest: 150, note: '4 sets of 6–8 reps' },
  fitness:  { name: 'General fitness', sets: 3, low: 12, high: 15, rest: 60, note: '3 sets of 12–15 reps' }
};

const TIME_RANGE = { low: 20, high: 45 }; // seconds, for 'time' exercises
