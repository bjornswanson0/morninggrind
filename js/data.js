/* Morning Grind — programming data (mirrors the daily newsletter routine) */

// Assumed starting 1RMs (lb). Editable in Settings; loads recompute from these.
const DEFAULT_1RM = { squat:285, deadlift:365, bench:215, incline:185, ohp:130, row:185, pullupAdd:70 };
function getMaxes(){ try { return Object.assign({}, DEFAULT_1RM, JSON.parse(localStorage.getItem('mg_maxes')||'{}')); } catch { return {...DEFAULT_1RM}; } }
const PCT = { 6:0.80, 8:0.75, 10:0.72, 12:0.68, 15:0.65 };
const rm = (lift, reps) => Math.round((getMaxes()[lift] * (PCT[reps] || 0.7)) / 5) * 5;

// ex(name, sets, reps, load, rpe, group) — group ties it to a swap pool in ALTS
const ex = (name, sets, reps, load, rpe, g) => ({ name, sets, reps, load: String(load), rpe, g });

const PL = (name) => ({ name, url: 'https://open.spotify.com/search/' + encodeURIComponent(name) + '/playlists' });

// Weekly split keyed by JS day index (0=Sun … 6=Sat)
const SPLIT = {
  1: { title:'Upper Push — Strength & Hypertrophy', tag:'push', outdoor:false, playlist:PL('Beast Mode'), ex:[
      ex('Incline Barbell Press', 4, 8, rm('incline',8), 8, 'pressH'),
      ex('Overhead Press', 4, 6, rm('ohp',6), 8, 'pressV'),
      ex('Cable Fly', 3, 12, '30/side', 9, 'chestIso'),
      ex('Cable Lateral Raise', 3, 15, 20, 9, 'latRaise'),
      ex('Weighted Dip', 3, 10, '+25', 8, 'pressH'),
      ex('Rope Pushdown', 3, 15, 50, 9, 'tricepsIso'),
      ex('Hanging Leg Raise', 3, 12, 'BW', 8, 'core'),
  ]},
  2: { title:'Lower Strength + Intervals', tag:'legs', outdoor:false, playlist:PL('Power Workout'), ex:[
      ex('Back Squat', 4, 6, rm('squat',6), 8, 'squat'),
      ex('Romanian Deadlift', 3, 10, 185, 8, 'hinge'),
      ex('Hack Squat', 3, 12, 180, 9, 'squat'),
      ex('Walking Lunge', 3, 12, 40, 8, 'lunge'),
      ex('Leg Curl', 3, 15, 90, 9, 'hamIso'),
      ex('Standing Calf Raise', 4, 15, 180, 9, 'calf'),
      ex('Treadmill Intervals', 1, '12 min', '6×30s hard / 90s easy', '-', 'condition'),
  ]},
  3: { title:'Upper Pull — Width & Thickness', tag:'pull', outdoor:false, playlist:PL('Gym Flow'), ex:[
      ex('Weighted Pull-up', 4, 6, '+35', 8, 'pullV'),
      ex('Barbell Row', 4, 8, rm('row',8), 8, 'rowH'),
      ex('Lat Pulldown', 3, 12, 120, 9, 'pullV'),
      ex('Chest-Supported Row', 3, 12, 90, 9, 'rowH'),
      ex('Face Pull', 3, 15, 40, 9, 'rearDelt'),
      ex('Incline DB Curl', 3, 12, 30, 9, 'bicepIso'),
      ex('Easy Pool Swim (optional)', 1, '10–15 min', 'easy', '-', 'condition'),
  ]},
  4: { title:'Athletic / Power + Tempo Run', tag:'power', outdoor:true, playlist:PL('Adrenaline Workout'), ex:[
      ex('Trap-Bar Jump', 5, 3, 155, 7, 'plyo'),
      ex('Box Jump', 4, 4, 'BW', 7, 'plyo'),
      ex('Push Press', 4, 5, 115, 7, 'pressV'),
      ex('Walking Lunge', 3, 10, 40, 8, 'lunge'),
      ex('Hanging Knee Raise', 3, 15, 'BW', 8, 'core'),
      ex('Outdoor Tempo Run', 1, '15–20 min', 'steady, ~80%', '-', 'condition'),
  ]},
  5: { title:'Upper Hypertrophy — Delts & Arms', tag:'pump', outdoor:false, playlist:PL('Pumping Iron'), ex:[
      ex('Incline DB Press', 4, 10, 60, 9, 'pressH'),
      ex('Cable Lateral Raise', 4, 15, 20, 9, 'latRaise'),
      ex('Cable Fly', 3, 15, 25, 9, 'chestIso'),
      ex('EZ-Bar Curl', 4, 12, 60, 9, 'bicepIso'),
      ex('Overhead Triceps Ext', 4, 12, 70, 9, 'tricepsIso'),
      ex('Rear Delt Fly', 3, 15, 20, 9, 'rearDelt'),
  ]},
  6: { title:'Long Conditioning + Posterior Chain', tag:'conditioning', outdoor:true, playlist:PL('Cardio Workout'), ex:[
      ex('Run or Swim', 1, '30–40 min run / 1500–2000 m', 'steady', '-', 'condition'),
      ex('Romanian Deadlift', 3, 10, 205, 8, 'hinge'),
      ex('Hip Thrust', 3, 12, 185, 8, 'glute'),
      ex('Back Extension', 3, 15, 'BW', 8, 'glute'),
  ]},
  0: { title:'Active Recovery', tag:'recovery', outdoor:false, playlist:PL('Stretching & Recovery'), ex:[
      ex('Easy Pool Swim', 1, '15–20 min', 'easy', '-', 'condition'),
      ex('Mobility Flow', 1, '10 min', 'full body', '-', 'mobility'),
      ex('Core Circuit', 3, 'rounds', 'plank / deadbug / bird-dog', '-', 'core'),
      ex('Breathing', 1, '5 min', 'box breathing', '-', 'mobility'),
  ]},
};

// Swap pools — "mystery box" of similar movements. {name, load}; sets/reps/rpe inherit from the slot.
const A = (name, load) => ({ name, load: String(load) });
const ALTS = {
  pressH: [A('Flat Barbell Bench',175),A('Flat DB Press',70),A('Incline DB Press',60),A('Machine Chest Press',140),A('Weighted Dip','+25'),A('Push-up','BW'),A('Smith Machine Bench',155),A('Floor Press',155),A('Svend Press',25)],
  pressV: [A('Seated DB Shoulder Press',55),A('Machine Shoulder Press',100),A('Arnold Press',45),A('Push Press',115),A('Landmine Press',70),A('Single-Arm KB Press',40),A('Z-Press',75),A('Pike Push-up','BW')],
  chestIso: [A('Pec-Deck Machine',100),A('Incline Cable Fly',25),A('Dumbbell Fly',30),A('Low-to-High Cable Fly',20)],
  latRaise: [A('DB Lateral Raise',20),A('Machine Lateral Raise',60),A('Cable Y-Raise',15),A('Leaning Cable Lateral',15)],
  tricepsIso: [A('Overhead Cable Ext',60),A('Skull Crushers',60),A('Triceps Dip Machine',120),A('DB Kickback',20),A('Close-Grip Bench',135)],
  core: [A('Cable Crunch',90),A('Hanging Knee Raise','BW'),A('Ab-Wheel Rollout','BW'),A('Plank','60s'),A('Weighted Decline Sit-up','+25'),A('KB Turkish Get-up',35),A('KB Farmer Carry','70/hand'),A('Weighted Plank','+25'),A('Mountain Climber','BW'),A('Pallof Press',40),A('Dead Bug','BW')],
  squat: [A('Front Squat',185),A('Hack Squat',180),A('Leg Press',360),A('Bulgarian Split Squat',40),A('Pendulum Squat',160),A('Goblet Squat',70),A('Belt Squat',200),A('Safety-Bar Squat',185),A('Smith Machine Squat',185)],
  hinge: [A('Romanian Deadlift',185),A('Trap-Bar Deadlift',275),A('Conventional Deadlift',255),A('Good Morning',95),A('Cable Pull-Through',90),A('Back Extension','BW'),A('Kettlebell Swing',53),A('KB Romanian Deadlift','53/hand')],
  lunge: [A('Walking Lunge',40),A('Reverse Lunge',40),A('Bulgarian Split Squat',40),A('Step-Up',35),A('Split Squat',45),A('KB Goblet Reverse Lunge',40)],
  hamIso: [A('Lying Leg Curl',90),A('Seated Leg Curl',100),A('Nordic Curl','BW'),A('Glute-Ham Raise','BW')],
  calf: [A('Standing Calf Raise',180),A('Seated Calf Raise',90),A('Leg-Press Calf Raise',200),A('Single-Leg Calf Raise',30)],
  pullV: [A('Lat Pulldown',120),A('Weighted Pull-up','+35'),A('Neutral-Grip Pulldown',120),A('Assisted Pull-up','-30'),A('Straight-Arm Pulldown',50)],
  rowH: [A('Chest-Supported Row',90),A('Seated Cable Row',130),A('One-Arm DB Row',75),A('T-Bar Row',115),A('Pendlay Row',135),A('KB Gorilla Row','53/hand')],
  rearDelt: [A('Face Pull',40),A('Rear Delt Fly',20),A('Reverse Pec-Deck',90),A('Cable Rear Delt',15)],
  bicepIso: [A('Incline DB Curl',30),A('EZ-Bar Curl',60),A('Hammer Curl',35),A('Cable Curl',70),A('Preacher Curl',55),A('Spider Curl',30)],
  condition: [A('Outdoor Run','steady'),A('Treadmill Run','steady'),A('Pool Swim','easy'),A('Rowing Machine','moderate'),A('Assault Bike','hard'),A('Stair Climber','steady'),A('Incline Treadmill Walk','brisk'),A('Elliptical','steady'),A('Jump Rope','intervals'),A('KB Swing EMOM','10 min')],
  plyo: [A('Box Jump','BW'),A('Trap-Bar Jump',155),A('Broad Jump','BW'),A('Med-Ball Slam',20),A('Kettlebell Swing',55),A('Depth Jump','BW'),A('Burpee','BW'),A('Jump Squat','BW'),A('Skater Bound','BW')],
  glute: [A('Hip Thrust',185),A('Glute Bridge',135),A('Cable Kickback',30),A('Back Extension','BW'),A('Bulgarian Split Squat',40),A('Frog Pump',95),A('Reverse Hyper',90),A('Single-Leg Hip Thrust','BW')],
  mobility: [A('Mobility Flow','10 min'),A('Yoga Flow','15 min'),A('Foam Rolling','10 min'),A('Dynamic Stretch','8 min'),A('Cat-Cow + Hips','8 min'),A('Couch Stretch','6 min'),A('90/90 Hip Switch','6 min')],
  traps: [A('Barbell Shrug',225),A('DB Shrug',80),A('Trap-Bar Shrug',275),A('Cable Shrug',150),A('Farmer Hold','70/hand'),A('Power Shrug',185)],
};
// Full option list for a slot: the original first, then its pool (deduped by name)
function optionsFor(e){
  const out=[{name:e.name, load:e.load}]; const seen=new Set([e.name]);
  ((e.g && ALTS[e.g]) || []).forEach(a=>{ if(!seen.has(a.name)){ seen.add(a.name); out.push(a); } });
  return out;
}

// Weekly accessory rotation — the first two slots (anchor lifts) stay fixed for
// progression; later slots with a swap pool rotate deterministically each calendar
// week, so the same weekday reads differently week to week. Conditioning and
// mobility slots stay as planned (the weather card already steers those).
// Only applies to the default split — picked/AI/custom sessions render as authored.
function weekSeed(k){ const d=new Date(k+'T12:00'); const jan1=new Date(d.getFullYear(),0,1); return d.getFullYear()*53 + Math.floor((Math.floor((d-jan1)/864e5)+jan1.getDay())/7); }
const weekMixLetter = k => String.fromCharCode(65 + weekSeed(k)%4);
function defaultIdx(e,i,k){
  if(i<2 || !e.g || e.g==='condition' || e.g==='mobility' || !ALTS[e.g] || !ALTS[e.g].length) return 0;
  return (weekSeed(k) + i*3) % optionsFor(e).length;
}

// Full-session registry — the 7 split days (by tag) + extra "pick a different workout" options
const SESSIONS = {};
Object.values(SPLIT).forEach(s => { SESSIONS[s.tag] = s; });
SESSIONS.fullbody = { title:'Full Body', tag:'fullbody', outdoor:false, playlist:PL('Beast Mode'), ex:[
  ex('Back Squat',3,6,rm('squat',6),8,'squat'),
  ex('Incline Barbell Press',3,8,rm('incline',8),8,'pressH'),
  ex('Barbell Row',3,8,rm('row',8),8,'rowH'),
  ex('Romanian Deadlift',3,10,185,8,'hinge'),
  ex('Cable Lateral Raise',3,15,20,9,'latRaise'),
  ex('Hanging Leg Raise',3,12,'BW',8,'core'),
]};
SESSIONS.bodyweight = { title:'Bodyweight / Travel', tag:'bodyweight', outdoor:false, playlist:PL('Workout'), ex:[
  ex('Push-up',4,15,'BW',8,'pressH'),
  ex('Pull-up',4,8,'BW',8,'pullV'),
  ex('Bodyweight Squat',4,20,'BW',8,'squat'),
  ex('Walking Lunge',3,12,'BW',8,'lunge'),
  ex('Pike Push-up',3,10,'BW',8,'pressV'),
  ex('Plank',3,'60s','BW','-','core'),
]};
SESSIONS.core = { title:'Core & Abs', tag:'core', outdoor:false, playlist:PL('Workout'), ex:[
  ex('Hanging Leg Raise',4,12,'BW',9,'core'),
  ex('Cable Crunch',4,15,90,9,'core'),
  ex('Ab-Wheel Rollout',3,10,'BW',9,'core'),
  ex('Russian Twist',3,20,25,8,'core'),
  ex('Plank',3,'60s','BW','-','core'),
]};
SESSIONS.cardio = { title:'Cardio Session', tag:'cardio', outdoor:true, playlist:PL('Cardio Workout'), ex:[
  ex('Warm-up Jog',1,'5 min','easy','-','condition'),
  ex('Intervals',1,'8 rounds','30s hard / 90s easy','-','condition'),
  ex('Steady Cardio',1,'15 min','moderate','-','condition'),
  ex('Cool-down Walk',1,'5 min','easy','-','condition'),
]};
SESSIONS.kettlebell = { title:'Kettlebell Strength & Flow', tag:'kettlebell', outdoor:false, playlist:PL('Kettlebell Workout'), ex:[
  ex('Kettlebell Swing',5,15,53,8,'hinge'),
  ex('KB Goblet Squat',4,10,53,8,'squat'),
  ex('KB Clean & Press',4,'8/side',35,8,'pressV'),
  ex('KB Gorilla Row',4,'10/side',53,8,'rowH'),
  ex('KB Goblet Reverse Lunge',3,'10/side',40,8,'lunge'),
  ex('KB Turkish Get-up',3,'2/side',35,7,'core'),
  ex('KB Farmer Carry',3,'40 yd','70/hand',8,'core'),
]};
SESSIONS.mobility = { title:'Mobility & Recovery', tag:'mobility', outdoor:false, playlist:PL('Stretching & Recovery'), ex:[
  ex('Full-Body Mobility Flow',1,'12 min','easy','-','mobility'),
  ex('Foam Rolling',1,'8 min','full body','-','mobility'),
  ex('Hip & T-Spine Openers',1,'8 min','easy','-','mobility'),
  ex('Breathing',1,'5 min','box breathing','-','mobility'),
]};

SESSIONS.chestback = { title:'Chest & Back — Antagonist Supersets', tag:'chestback', outdoor:false, playlist:PL('Beast Mode'), ex:[
  ex('Flat Barbell Bench',4,8,rm('bench',8),8,'pressH'),
  ex('Weighted Pull-up',4,8,'+25',8,'pullV'),
  ex('Incline DB Press',3,10,60,9,'pressH'),
  ex('Chest-Supported Row',3,10,90,9,'rowH'),
  ex('Cable Fly',3,15,25,9,'chestIso'),
  ex('Lat Pulldown',3,12,120,9,'pullV'),
  ex('Hanging Leg Raise',3,12,'BW',8,'core'),
]};
SESSIONS.backbis = { title:'Back & Biceps', tag:'backbis', outdoor:false, playlist:PL('Gym Flow'), ex:[
  ex('Weighted Pull-up',4,6,'+35',8,'pullV'),
  ex('Barbell Row',4,8,rm('row',8),8,'rowH'),
  ex('Lat Pulldown',3,12,120,9,'pullV'),
  ex('Seated Cable Row',3,12,130,9,'rowH'),
  ex('Face Pull',3,15,40,9,'rearDelt'),
  ex('EZ-Bar Curl',4,12,60,9,'bicepIso'),
  ex('Incline DB Curl',3,12,30,9,'bicepIso'),
]};
SESSIONS.chesttri = { title:'Chest & Triceps', tag:'chesttri', outdoor:false, playlist:PL('Pumping Iron'), ex:[
  ex('Flat Barbell Bench',4,8,rm('bench',8),8,'pressH'),
  ex('Incline DB Press',4,10,60,9,'pressH'),
  ex('Cable Fly',3,15,25,9,'chestIso'),
  ex('Weighted Dip',3,10,'+25',8,'pressH'),
  ex('Rope Pushdown',4,15,50,9,'tricepsIso'),
  ex('Overhead Triceps Ext',3,12,70,9,'tricepsIso'),
]};
SESSIONS.shoulders = { title:'Shoulders & Traps', tag:'shoulders', outdoor:false, playlist:PL('Pumping Iron'), ex:[
  ex('Overhead Press',4,6,rm('ohp',6),8,'pressV'),
  ex('Seated DB Shoulder Press',3,10,55,9,'pressV'),
  ex('Cable Lateral Raise',4,15,20,9,'latRaise'),
  ex('Rear Delt Fly',3,15,20,9,'rearDelt'),
  ex('Barbell Shrug',4,12,225,9,'traps'),
  ex('Face Pull',3,15,40,9,'rearDelt'),
]};
SESSIONS.posterior = { title:'Glutes & Hamstrings', tag:'posterior', outdoor:false, playlist:PL('Power Workout'), ex:[
  ex('Romanian Deadlift',4,8,205,8,'hinge'),
  ex('Hip Thrust',4,10,225,8,'glute'),
  ex('Bulgarian Split Squat',3,10,40,8,'lunge'),
  ex('Leg Curl',3,15,90,9,'hamIso'),
  ex('Back Extension',3,15,'BW',8,'glute'),
  ex('Standing Calf Raise',4,15,180,9,'calf'),
]};
SESSIONS.dumbbell = { title:'Dumbbell Only', tag:'dumbbell', outdoor:false, playlist:PL('Workout'), ex:[
  ex('DB Goblet Squat',4,12,70,8,'squat'),
  ex('Flat DB Press',4,10,70,8,'pressH'),
  ex('One-Arm DB Row',4,'10/side',75,8,'rowH'),
  ex('Seated DB Shoulder Press',3,10,55,8,'pressV'),
  ex('DB Romanian Deadlift',3,12,60,8,'hinge'),
  ex('DB Lateral Raise',3,15,20,9,'latRaise'),
  ex('Hammer Curl',3,12,35,9,'bicepIso'),
]};
SESSIONS.hiit = { title:'HIIT / Metcon', tag:'hiit', outdoor:false, playlist:PL('HIIT Workout'), ex:[
  ex('Kettlebell Swing',5,20,53,8,'hinge'),
  ex('Burpee',5,12,'BW',8,'plyo'),
  ex('Goblet Squat',5,15,53,8,'squat'),
  ex('Mountain Climber',5,'40s','BW',8,'core'),
  ex('Assault Bike Sprint',1,'6 rounds','20s all-out / 40s easy','-','condition'),
]};
SESSIONS.powerlifting = { title:'Powerlifting — Squat · Bench · Dead', tag:'powerlifting', outdoor:false, playlist:PL('Powerlifting'), ex:[
  ex('Back Squat',5,3,rm('squat',6),8,'squat'),
  ex('Bench Press',5,3,rm('bench',6),8,'pressH'),
  ex('Deadlift',3,3,255,8,'hinge'),
  ex('Barbell Row',3,8,rm('row',8),8,'rowH'),
  ex('Weighted Plank',3,'45s','+25','-','core'),
]};
SESSIONS.sprints = { title:'Sprint & Track Intervals', tag:'sprints', outdoor:true, playlist:PL('Running Workout'), ex:[
  ex('Dynamic Warm-up',1,'8 min','easy','-','mobility'),
  ex('Strides',4,'60m','build to ~90%','-','condition'),
  ex('Sprint Intervals',1,'8×100m','hard / walk back','-','condition'),
  ex('Tempo Finish',1,'8 min','steady ~80%','-','condition'),
  ex('Cool-down Walk',1,'5 min','easy','-','condition'),
]};

// What shows in the "Change today's workout" picker
const SESSION_PICKER = [
  {key:'push', icon:'dumbbell', label:'Upper Push'},
  {key:'pull', icon:'pull', label:'Upper Pull'},
  {key:'legs', icon:'legs', label:'Lower / Legs'},
  {key:'pump', icon:'zap', label:'Arms & Delts'},
  {key:'shoulders', icon:'zap', label:'Shoulders & Traps'},
  {key:'chestback', icon:'dumbbell', label:'Chest & Back'},
  {key:'backbis', icon:'pull', label:'Back & Biceps'},
  {key:'chesttri', icon:'dumbbell', label:'Chest & Triceps'},
  {key:'posterior', icon:'legs', label:'Glutes & Hams'},
  {key:'power', icon:'activity', label:'Athletic / Power'},
  {key:'powerlifting', icon:'trophy', label:'Powerlifting'},
  {key:'kettlebell', icon:'kettlebell', label:'Kettlebell'},
  {key:'dumbbell', icon:'dumbbell', label:'Dumbbell Only'},
  {key:'fullbody', icon:'person', label:'Full Body'},
  {key:'hiit', icon:'flame', label:'HIIT / Metcon'},
  {key:'conditioning', icon:'mountain', label:'Long Conditioning'},
  {key:'cardio', icon:'heart', label:'Cardio Session'},
  {key:'sprints', icon:'activity', label:'Sprint & Track'},
  {key:'core', icon:'hexagon', label:'Core & Abs'},
  {key:'bodyweight', icon:'plane', label:'Bodyweight / Travel'},
  {key:'mobility', icon:'wind', label:'Mobility & Recovery'},
];

// Rotating opener: verse/quote + grounding reflection + matching song
const OPENERS = [
  { verse:'"Here am I. Send me!"', ref:'Isaiah 6:8',
    why:'Isaiah volunteers the instant he’s called — before he knows the assignment or the cost. That’s the posture: commit first, figure out the how later. Today’s win isn’t feeling ready, it’s raising your hand — to the session, the hard conversation, the opportunity — before doubt talks you out of it.',
    song:'Eye of the Tiger', artist:'Survivor' },
  { verse:'"I can do all things through Christ who strengthens me."', ref:'Philippians 4:13',
    why:'Paul wrote this from prison, not a mountaintop — his point is that the strength to endure comes from outside himself. So it’s less a lifting slogan than permission to meet a hard day, a plateau, or a setback from a place of supply, not strain. You don’t have to manufacture it — draw on it.',
    song:'Stronger', artist:'Kanye West' },
  { verse:'"They that wait upon the Lord shall renew their strength; they shall mount up with wings as eagles."', ref:'Isaiah 40:31',
    why:'The word for “wait” means to hope with tension — like a coiled spring, not passive sitting. Strength here is renewed through trust and recovery, not grinding. On a deload day, bad sleep, or a slow season, this is your reminder that rest and patience are part of getting stronger — not a break from it.',
    song:'Rise Up', artist:'Andra Day' },
  { verse:'"Be strong and courageous. Do not be afraid; do not be discouraged."', ref:'Joshua 1:9',
    why:'God says this to Joshua right before the biggest, scariest assignment of his life. Courage isn’t the absence of fear — it’s moving forward anyway, and not alone. The last heavy set, the interview, the leap you’ve been putting off — same charge: step in.',
    song:'Till I Collapse', artist:'Eminem' },
  { verse:'"You have power over your mind — not outside events. Realize this, and you will find strength."', ref:'Marcus Aurelius',
    why:'Aurelius ran an empire and still fought to separate what was his — his choices — from what wasn’t: everything else. You can’t control the weather, your soreness, the market, or other people’s decisions. You can control whether you show up and how you respond, so spend your energy only there.',
    song:'Can’t Hold Us', artist:'Macklemore & Ryan Lewis' },
  { verse:'"I have fought the good fight, I have finished the race, I have kept the faith."', ref:'2 Timothy 4:7',
    why:'Paul writes this near the end, looking back — fought, finished, kept: the report card of a whole life. It reframes today’s work as one more entry in a story you’ll eventually review. Train and live so the summary reads, “I finished well.”',
    song:'Remember the Name', artist:'Fort Minor' },
  { verse:'"As iron sharpens iron, so one person sharpens another."', ref:'Proverbs 27:17',
    why:'Sharpening only happens through friction and contact — a blade left alone stays dull. The heavy set, the honest friend, the demanding day: that’s the iron. Don’t resent the resistance in your training or your relationships — it’s the exact thing giving you an edge.',
    song:'Lose Yourself', artist:'Eminem' },
  { verse:'"The credit belongs to the man who is actually in the arena… who spends himself in a worthy cause."', ref:'Theodore Roosevelt',
    why:'Roosevelt’s point: applause is cheap and criticism cheaper — only the one actually attempting the hard thing has skin in the game. Today you’re in the arena: training, building, putting yourself out there. Whatever the result, you’re spending yourself on something real — and that already sets you apart from the commentators.',
    song:'Hall of Fame', artist:'The Script' },
  { verse:'"Run in such a way as to get the prize. Everyone who competes goes into strict training."', ref:'1 Corinthians 9:24–27',
    why:'Paul literally compares the life of faith to an athlete’s strict training — same discipline, higher stakes. Every clean rep, early alarm, and disciplined meal is practice for who you’re becoming everywhere else. You’re not just training a body — you’re training a will that carries into your work and relationships.',
    song:'The Champion', artist:'Carrie Underwood' },
  { verse:'"You will never always be motivated. You have to learn to be disciplined."', ref:'David Goggins',
    why:'Goggins’ whole message: feelings are unreliable teammates — motivation shows up when it wants, discipline shows up on schedule. The days you don’t feel like it are the ones that actually build the identity. Do the work anyway, and “someone who follows through” stops being a goal and becomes who you are.',
    song:'Numb / Encore', artist:'Jay-Z & Linkin Park' },
  { verse:'"This is the day the Lord has made; let us rejoice and be glad in it."', ref:'Psalm 118:24',
    why:'This was sung walking into the temple — gratitude declared before the day unfolds, not after it goes well. Deciding up front that today is a gift changes how you walk into the gym, the office, everything. Joy first, then work — not work, then maybe joy.',
    song:'Beautiful Day', artist:'U2' },
  { verse:'"Let us not become weary in doing good, for at the proper time we will reap a harvest if we do not give up."', ref:'Galatians 6:9',
    why:'Paul’s promise has exactly one condition: don’t quit before the season turns. Training, saving, building a career — the reps compound quietly long before results show. The harvest is scheduled; your only job is to still be sowing when it arrives.',
    song:'Started From the Bottom', artist:'Drake' },
  { verse:'"For though the righteous fall seven times, they rise again."', ref:'Proverbs 24:16',
    why:'The righteous person’s advantage isn’t never falling — it’s a higher rise count. A missed lift, a bad week, a blown plan: none of that is the story; staying down would be. Get up one more time than you fall and the record still reads “rose.”',
    song:'Not Afraid', artist:'Eminem' },
  { verse:'"Whatever you do, work at it with all your heart, as working for the Lord, not for men."', ref:'Colossians 3:23',
    why:'The audience changes the effort. Nobody sees your 6 AM session or the quiet extra rep — and that’s the point: excellence for an audience of One doesn’t need applause to keep going. Do the unseen work like it’s the main event.',
    song:'All of the Lights', artist:'Kanye West' },
  { verse:'"Suffering produces perseverance; perseverance, character; and character, hope."', ref:'Romans 5:3–4',
    why:'The chain only runs one direction — hope is built at the end of it, not handed out at the start. Every hard set and hard season is the first link doing its job. You don’t get the character without the load.',
    song:'Survivor', artist:'Destiny’s Child' },
  { verse:'"Let us throw off everything that hinders… and run with perseverance the race marked out for us."', ref:'Hebrews 12:1',
    why:'Two moves here: drop the weight that isn’t yours to carry, then run your lane — the race “marked out for us,” not someone else’s. Comparison, old habits, dead-end worries: that’s the baggage. Travel light and run long.',
    song:'Run This Town', artist:'Jay-Z' },
  { verse:'"Whatever your hand finds to do, do it with all your might."', ref:'Ecclesiastes 9:10',
    why:'Solomon’s antidote to a scattered life: full effort on the thing actually in front of you. Half-attention makes everything take twice as long and mean half as much. One session, one task, one conversation — all in, then next.',
    song:'POWER', artist:'Kanye West' },
  { verse:'"Do not worry about tomorrow, for tomorrow will worry about itself."', ref:'Matthew 6:34',
    why:'Jesus isn’t banning planning — he’s banning pre-paying interest on problems that may never arrive. You only ever get strength for today’s load, today’s reps. Do today well; tomorrow comes with its own supply.',
    song:'Lovely Day', artist:'Bill Withers' },
  { verse:'"Physical training is of some value, but godliness has value for all things."', ref:'1 Timothy 4:8',
    why:'Paul — no enemy of discipline — still ranks it: the body is the training ground, not the trophy. The habits you build under the bar — consistency, patience, humility — are meant to travel into how you love people and keep your word. Train the body; aim the discipline higher.',
    song:'Higher Love', artist:'Steve Winwood' },
  { verse:'"Let the morning bring me word of your unfailing love, for I have put my trust in you."', ref:'Psalm 143:8',
    why:'David asks for the reminder in the morning — before decisions, before news, before anyone else’s voice gets in. What you hear first calibrates everything after it. Win the first ten minutes and the day tilts your way.',
    song:'Here Comes the Sun', artist:'The Beatles' },
  { verse:'"We suffer more often in imagination than in reality."', ref:'Seneca',
    why:'Most of the pain of a hard thing is the week spent dreading it — the set lasts forty seconds; the dread ran four days. Seneca’s fix is to walk straight at the feared thing and let reality, which is almost always smaller, replace the projection.',
    song:'Don’t Stop Me Now', artist:'Queen' },
  { verse:'"No man is free who is not master of himself."', ref:'Epictetus',
    why:'A former slave turned philosopher had standing to define freedom — and he didn’t define it as circumstances. Whoever can’t skip the snooze, the scroll, or the impulse is taking orders all day, just not from himself. Every kept promise to yourself buys a piece of freedom back.',
    song:'Whatever It Takes', artist:'Imagine Dragons' },
  { verse:'"We must all suffer one of two things: the pain of discipline or the pain of regret."', ref:'Jim Rohn',
    why:'Both hurt — the difference is timing and price. Discipline costs ounces daily; regret bills you in bulk, years later, with interest. This morning’s alarm was the cheap invoice. Pay small, pay now.',
    song:'The Show Goes On', artist:'Lupe Fiasco' },
  { verse:'"Don’t quit. Suffer now and live the rest of your life as a champion."', ref:'Muhammad Ali',
    why:'The greatest of all time admitted he hated every minute of training — loving the work was never the requirement. The trade he made was pain with an expiration date for pride without one. You don’t have to enjoy every session; you have to refuse the version of you that skipped it.',
    song:'The Greatest', artist:'Sia' },
  { verse:'"Waste no more time arguing about what a good man should be. Be one."', ref:'Marcus Aurelius',
    why:'An emperor writing to himself, tired of his own philosophizing. There’s a version of growth that’s all research — the perfect program, the perfect plan — and it’s procrastination wearing glasses. The argument ends when the work starts.',
    song:'Man in the Mirror', artist:'Michael Jackson' },
  { verse:'"Great things come from hard work and perseverance. No excuses."', ref:'Kobe Bryant',
    why:'Mamba mentality was never about talent — it was 4 AM workouts years after he’d already made it, because the standard was internal. Excuses are always available and always full price. The separator is boring: work, again, today.',
    song:'All the Way Up', artist:'Fat Joe & Remy Ma' },
  { verse:'"Consider it pure joy… whenever you face trials of many kinds, because the testing of your faith produces perseverance."', ref:'James 1:2–3',
    why:'“Consider” is an accounting word — James is telling you how to book the entry, not how to feel. File the hard morning, the heavy set, the tough season under assets, because that’s what they’re building. The test is the training.',
    song:'Ain’t No Mountain High Enough', artist:'Marvin Gaye & Tammi Terrell' },
  { verse:'"The Lord is my strength and my shield; my heart trusts in him, and he helps me."', ref:'Psalm 28:7',
    why:'Strength and shield — offense and defense from the same source. David wrote this in the middle of trouble, not after it resolved: the trust came first, the help followed. Walk into the day covered on both sides.',
    song:'Stronger (What Doesn’t Kill You)', artist:'Kelly Clarkson' },
  { verse:'"The only place success comes before work is in the dictionary."', ref:'Vince Lombardi',
    why:'Lombardi’s teams won on fundamentals repeated past boredom — the same blocking drills, the same six plays. Everyone wants the result; the order of operations is non-negotiable. Show up, do the unglamorous thing again, and let the alphabet be the only place work comes second.',
    song:'Can’t Stop', artist:'Red Hot Chili Peppers' },
  { verse:'"The last three or four reps is what makes the muscle grow. This area of pain divides a champion from someone who is not."', ref:'Arnold Schwarzenegger',
    why:'The first eight reps are the entry fee — growth lives only in the ones you don’t want to do. It’s true past the gym too: the last hour of study, the follow-up call, the edit after “good enough.” Everything worth having sits on the far side of “I’d rather stop.”',
    song:'Welcome to the Jungle', artist:'Guns N’ Roses' },
  { verse:'"Get busy living, or get busy dying."', ref:'The Shawshank Redemption',
    why:'Andy says it after two decades in a cell — his way of insisting there’s no neutral gear. Every day you’re either moving toward the life you want or drifting from it, and the morning is where you pick. Choose living, then do one thing that proves it.',
    song:'Feeling Good', artist:'Nina Simone' },
  { verse:'"It ain’t about how hard you hit. It’s about how hard you can get hit and keep moving forward."', ref:'Rocky Balboa',
    why:'Rocky’s whole philosophy in one line — winning was never about being untouchable, it’s about absorbing the blow and taking the next step anyway. The setback, the bad rep, the rough week will land. What counts is that you keep walking through it.',
    song:'Gonna Fly Now', artist:'Bill Conti' },
  { verse:'"Why do we fall, sir? So that we can learn to pick ourselves up."', ref:'Batman Begins',
    why:'Alfred says it to a Bruce Wayne who’s ready to quit — the falling isn’t the failure, it’s the lesson. The whole value of a missed lift or a hard day is in the getting-back-up. Fall today, then practice the rise.',
    song:'It’s My Life', artist:'Bon Jovi' },
  { verse:'"Do. Or do not. There is no try."', ref:'Yoda, The Empire Strikes Back',
    why:'Yoda’s point is that “trying” is often a pre-built excuse — a soft exit you reach for before you’ve fully committed. Decide you’re doing the session, the hard thing, the reps, and the word “try” disappears. Commitment changes the whole posture.',
    song:'Star Wars (Main Title)', artist:'John Williams' },
  { verse:'"What we do in life echoes in eternity."', ref:'Maximus, Gladiator',
    why:'Maximus rallies his men by reminding them the moment is bigger than the moment. The unseen work — today’s effort, today’s standard — doesn’t vanish; it compounds into who you become. Train like it echoes, because it does.',
    song:'Now We Are Free', artist:'Hans Zimmer & Lisa Gerrard' },
  { verse:'"Every man dies. Not every man really lives."', ref:'William Wallace, Braveheart',
    why:'Wallace’s challenge is that mere survival isn’t the goal — a fully-spent life is. Playing it safe and playing it small both end in the same place. So take the harder set, the bolder swing, the real effort; that’s what “really lives” looks like.',
    song:'Warriors', artist:'Imagine Dragons' },
  { verse:'"I must not fear. Fear is the mind-killer."', ref:'Frank Herbert, Dune',
    why:'The litany treats fear as something to face and let pass through you, not obey. Fear will show up before the heavy set, the leap, the hard conversation — that’s normal. Name it, let it move through, and act while it’s still leaving.',
    song:'Enter Sandman', artist:'Metallica' },
  { verse:'"Discipline equals freedom."', ref:'Jocko Willink',
    why:'The SEAL commander’s paradox: the more you lock down the small daily disciplines, the freer you become. The early alarm, the planned meal, the done workout buy you options later that a chaotic day never can. Constraint now is what buys freedom then.',
    song:'Believer', artist:'Imagine Dragons' },
  { verse:'"Success is not final, failure is not fatal: it is the courage to continue that counts."', ref:'Winston Churchill',
    why:'Churchill led through years where every win could be undone and every loss survived — so he anchored on the one constant: showing up again. Don’t over-read today’s result in either direction; the thread that matters is that you keep going. Continue is the whole game.',
    song:'The Show Must Go On', artist:'Queen' },
  { verse:'"If you’re going through hell, keep going."', ref:'Winston Churchill',
    why:'The worst place to stop is the middle of the fire — pausing there just lets it burn longer. If today is the hard part of a hard stretch, the move is forward, not frozen. Momentum is the exit.',
    song:'Through the Fire and Flames', artist:'DragonForce' },
  { verse:'"In the midst of chaos, there is also opportunity."', ref:'Sun Tzu',
    why:'The ancient strategist saw that disorder isn’t only a threat — it’s where the opening hides. A disrupted plan, a missed session, a rough week can become the moment you adapt and get sharper. Look for the door the chaos just opened.',
    song:'Uprising', artist:'Muse' },
  { verse:'"The harder the conflict, the greater the triumph."', ref:'George Washington',
    why:'Washington lost more battles than he won and still understood the math — easy victories mean little, hard-won ones define you. The difficulty in front of you isn’t a reason to shrink; it’s the size of the reward. Welcome the resistance.',
    song:'We Are the Champions', artist:'Queen' },
  { verse:'"The only easy day was yesterday."', ref:'U.S. Navy SEALs',
    why:'The SEAL motto is a warning against coasting on what you already survived — today asks for its own effort. Yesterday’s win doesn’t log today’s reps. Show up ready to earn it again.',
    song:'Feel Invincible', artist:'Skillet' },
  { verse:'"I’ve failed over and over and over again in my life. And that is why I succeed."', ref:'Michael Jordan',
    why:'The greatest scorer in the game led with his misses — not to be humble, but because the failures were the raw material of the success. Every airball and lost game was a rep in learning. Miss, adjust, take the next shot.',
    song:'Sirius', artist:'The Alan Parsons Project' },
  { verse:'"You miss 100% of the shots you don’t take."', ref:'Wayne Gretzky',
    why:'The Great One’s reminder that the guaranteed failure is the attempt you skip. The unsent message, the untried weight, the unasked question all resolve the same way — nothing. Take the shot; a miss at least teaches.',
    song:'Shoot to Thrill', artist:'AC/DC' },
  { verse:'"Everybody has a plan until they get punched in the mouth."', ref:'Mike Tyson',
    why:'Tyson’s blunt truth about reality versus theory — the perfect plan meets the first hard hit and you find out who you actually are. The goal isn’t a flawless plan; it’s the ability to adjust once it breaks. Build the habit of responding, not just planning.',
    song:'Can’t Be Touched', artist:'Roy Jones Jr.' },
  { verse:'"It’s hard to beat a person who never gives up."', ref:'Babe Ruth',
    why:'The home-run king also led the league in strikeouts — and it never stopped him from stepping back in. Persistence is an edge almost no one can out-work. Just keep coming back and you become the hard person to beat.',
    song:'Centuries', artist:'Fall Out Boy' },
  { verse:'"It always seems impossible until it’s done."', ref:'Nelson Mandela',
    why:'Mandela spent 27 years in prison and then led a nation — from inside, freedom looked impossible; from the far side, inevitable. The gap between “can’t” and “done” is just the work nobody sees yet. Start the impossible thing; that’s how it becomes done.',
    song:'Redemption Song', artist:'Bob Marley' },
  { verse:'"A champion is defined not by their wins but by how they can recover when they fall."', ref:'Serena Williams',
    why:'The most dominant player of her era measured herself by the comebacks, not the trophies. Anyone looks strong when they’re ahead; the character shows in the response to being down. Lose a set today and answer it — that’s the championship trait.',
    song:'Fight Song', artist:'Rachel Platten' },
  { verse:'"Whether you think you can, or you think you can’t — you’re right."', ref:'Henry Ford',
    why:'Ford’s point is that belief quietly sets the ceiling before you ever start. Decide it’s impossible and you’ll stop looking for the way; decide it’s possible and you’ll keep hunting. Pick the belief that keeps you moving.',
    song:'Unstoppable', artist:'Sia' },
  { verse:'"He who has a why to live can bear almost any how."', ref:'Friedrich Nietzsche',
    why:'Nietzsche’s insight is that a strong enough reason makes almost any difficulty survivable. When the how gets brutal — the grind, the pain, the long season — the fix is usually to reconnect with the why. Anchor the reason and the hard part gets carryable.',
    song:'My Way', artist:'Frank Sinatra' },
  { verse:'"Whatever you are, be a good one."', ref:'Abraham Lincoln',
    why:'Lincoln’s standard cuts across every role — the title matters less than the quality you bring to it. Whether it’s a workout, a shift, or a small task, do it fully. Excellence is available in whatever’s in front of you.',
    song:'A Change Is Gonna Come', artist:'Sam Cooke' },
  { verse:'"The way to get started is to quit talking and begin doing."', ref:'Walt Disney',
    why:'Disney built an empire on the same move — stop planning it perfectly and take the first real action. Talk and prep can quietly become procrastination in a nicer outfit. The clock starts when you start.',
    song:'Get Up Offa That Thing', artist:'James Brown' },
  { verse:'"We are what we repeatedly do. Excellence, then, is not an act, but a habit."', ref:'Will Durant, on Aristotle',
    why:'The line distills Aristotle: greatness isn’t a single heroic moment, it’s the boring thing done again and again. One good session doesn’t make you fit; the hundredth does. Aim at the habit and the excellence takes care of itself.',
    song:'Harder, Better, Faster, Stronger', artist:'Daft Punk' },
  { verse:'"The cave you fear to enter holds the treasure you seek."', ref:'Joseph Campbell',
    why:'Campbell studied every hero myth and found the same shape — the thing you’re avoiding is exactly where the growth is buried. The lift you dread, the conversation you’re dodging, the weakness you won’t train: that’s the cave. Walk in on purpose.',
    song:'The Phoenix', artist:'Fall Out Boy' },
  { verse:'"It ain’t over till it’s over."', ref:'Yogi Berra',
    why:'Berra’s famous line is a refusal to concede early — games, sets, and seasons turn late all the time. Down a few reps or behind on the day isn’t the final score. Keep playing; the ending isn’t written yet.',
    song:'Don’t Stop Believin’', artist:'Journey' },
  { verse:'"I fear not the man who has practiced 10,000 kicks once, but the man who has practiced one kick 10,000 times."', ref:'Bruce Lee',
    why:'Lee’s respect went to depth, not variety — mastery comes from the same fundamental repeated past boredom. Chasing novelty feels productive; grooving one movement thousands of times is what actually builds skill. Pick the basics and repeat them relentlessly.',
    song:'Ten Thousand Fists', artist:'Disturbed' },
  { verse:'"It does not matter how slowly you go as long as you do not stop."', ref:'Confucius',
    why:'Confucius removes speed from the equation and leaves the only thing that matters — not stopping. A slow rep, a light day, a small step all still count as forward. Protect the streak over the pace.',
    song:'Ain’t No Stoppin’ Us Now', artist:'McFadden & Whitehead' },
];
const spotifySearch = (o) => 'https://open.spotify.com/search/' + encodeURIComponent(o.song + ' ' + o.artist);
function dayOfYear(d){ const s=new Date(d.getFullYear(),0,0); return Math.floor((d-s)/864e5); }
// No-repeat rotation: today's pick is remembered (stable across re-renders), and
// the most recent ~2/3 of the pool is excluded, so a quote can't come back for
// roughly that many days (grows automatically as more quotes are added).
function openerFor(d){
  const k = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  let hist=[]; try{ hist=JSON.parse(localStorage.getItem('mg_opener_hist')||'[]'); }catch{}
  const hit=hist.find(h=>h.date===k);
  if(hit && OPENERS[hit.idx]) return OPENERS[hit.idx];
  const window=Math.min(OPENERS.length-1, Math.floor(OPENERS.length*2/3));
  const recent=new Set(hist.slice(-window).map(h=>h.idx));
  let seed=0; for(let i=0;i<k.length;i++) seed=(seed*31+k.charCodeAt(i))>>>0;
  const fresh=OPENERS.map((_,i)=>i).filter(i=>!recent.has(i));
  const idx=fresh.length?fresh[seed%fresh.length]:seed%OPENERS.length;
  hist.push({date:k, idx}); while(hist.length>Math.max(120, OPENERS.length*2)) hist.shift();
  try{ localStorage.setItem('mg_opener_hist', JSON.stringify(hist)); }catch{}
  return OPENERS[idx];
}

const GEO = { lat:40.7265, lon:-73.9815, tz:'America/New_York', place:'East Village' };
const WMO = {
  0:['☀️','Clear'],1:['🌤️','Mostly clear'],2:['⛅','Partly cloudy'],3:['☁️','Overcast'],
  45:['🌫️','Fog'],48:['🌫️','Fog'],51:['🌦️','Light drizzle'],53:['🌦️','Drizzle'],55:['🌧️','Drizzle'],
  61:['🌧️','Light rain'],63:['🌧️','Rain'],65:['🌧️','Heavy rain'],66:['🌧️','Freezing rain'],67:['🌧️','Freezing rain'],
  71:['🌨️','Light snow'],73:['🌨️','Snow'],75:['❄️','Heavy snow'],77:['🌨️','Snow grains'],
  80:['🌦️','Showers'],81:['🌧️','Showers'],82:['⛈️','Heavy showers'],85:['🌨️','Snow showers'],86:['❄️','Snow showers'],
  95:['⛈️','Thunderstorm'],96:['⛈️','Thunderstorm'],99:['⛈️','Thunderstorm'],
};
