import { ExamProfileConfig, ReadinessInput } from '../utils/apexEngine';

export type ExerciseCategory =
  | 'Push'
  | 'Pull'
  | 'Legs'
  | 'Core'
  | 'Full Body / Conditioning'
  | 'Mobility / Flexibility'
  | 'Skill Progressions'
  | 'Recovery / Stretching';

export interface ApexExerciseGuide {
  id: string;
  name: string;
  category: ExerciseCategory;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  equipment: 'No Equipment' | 'Pull-up Bar' | 'Parallel Bars' | 'Low Bar / Table';
  primaryMuscles: string[];
  secondaryMuscles: string[];
  startingPosition: string;
  movementSteps: string[];
  breathingPattern: string;
  recommendedSets: number;
  recommendedRepsOrHold: string;
  defaultTargetReps: number;
  recommendedRestSeconds: number;
  regression: string;
  progression: string;
  commonFormErrors: string[];
  safetyNote: string;
  poseSilhouette: 'pushup' | 'pullup' | 'dip' | 'squat' | 'lsit' | 'plank' | 'mobility' | 'handstand';
}

export interface ApexWorkoutTemplate {
  id: string;
  title: string;
  category: ExerciseCategory | 'Custom';
  subtitle: string;
  estimatedMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  exercises: Array<{
    exerciseId: string;
    name: string;
    sets: number;
    targetReps: number;
    restSeconds: number;
    notes?: string;
  }>;
}

export interface ApexRunLapSplit {
  lapNumber: number;
  distanceMeters: number;
  cumulativeSeconds: number;
  lapSeconds: number;
  targetCumulativeSeconds?: number;
}

export interface ApexRunSessionRecord {
  id: string;
  date: string;
  timestamp: string;
  sessionType:
    | 'Outdoor GPS Run'
    | 'Measured Ground / Track Run'
    | 'Treadmill / Indoor Run'
    | 'Interval Training'
    | 'Timed 1,600m Test'
    | 'Custom Distance / Time';
  trackingMode: 'gps_live' | 'manual_track' | 'demo_simulation';
  distanceMeters: number;
  durationSeconds: number;
  targetSeconds: number;
  averagePaceSecondsPerKm: number;
  averageSpeedKmh: number;
  maxSpeedKmh: number;
  splits: ApexRunLapSplit[];
  effortRpe: 1 | 2 | 3 | 4 | 5;
  surface: 'Synthetic Track' | 'Dirt / Academy Ground' | 'Road / Tarmac' | 'Grass' | 'Treadmill';
  footwearNotes?: string;
  warmUpCompleted: boolean;
  notes: string;
  isPersonalBest1600m?: boolean;
}

export interface ApexMealSuggestion {
  id: string;
  timingCategory:
    | 'Pre-Run (30–60m)'
    | 'Pre-Run (1–2h)'
    | 'Post-Run Recovery'
    | 'Pre-Calisthenics'
    | 'Post-Calisthenics'
    | 'Rest & Evening';
  title: string;
  hindiName: string;
  dietaryTag: 'Vegetarian' | 'Vegan' | 'Eggetarian';
  prepMinutes: number;
  digestionSpeed: 'Fast (Light)' | 'Moderate (Sustained)' | 'Slow (Recovery)';
  ingredients: string[];
  whyItWorks: string;
  approxCalories: number;
  approxProteinGrams: number;
  hydrationPairing: string;
}

export interface ApexFoodDiaryEntry {
  id: string;
  date: string;
  time: string;
  mealTiming:
    | 'Pre-Workout'
    | 'Post-Workout'
    | 'Breakfast'
    | 'Lunch'
    | 'Evening Snack'
    | 'Dinner';
  title: string;
  foodsIncluded: string;
  portionNote: string;
  status: 'eaten' | 'skipped' | 'substituted';
  caloriesValue?: number;
  proteinGrams?: number;
  macroSource: 'user_entered' | 'indian_home_estimate';
}

export interface ApexWaterEntry {
  id: string;
  date: string;
  time: string;
  amountMl: number;
  note?: string;
}

export interface ApexAcademySessionLog {
  id: string;
  date: string;
  academyName: string;
  attended: boolean;
  missedReason?: string;
  startTime: string;
  endTime: string;
  runningDistanceMeters: number;
  runningTimeSeconds?: number;
  warmUpMobilityDone: boolean;
  strengthWorkSummary: string;
  drillsDone: string[];
  difficultyRating: 1 | 2 | 3 | 4 | 5;
  postSessionFatigue: 1 | 2 | 3 | 4 | 5;
  trainerFeedback: string;
}

export interface ApexDailyCheckinRecord extends ReadinessInput {
  id: string;
  date: string;
  timestamp: string;
  readinessScore: number;
  directive: string;
}

export interface ApexProgressPhotoRecord {
  id: string;
  date: string;
  pose: 'Front Relaxed' | 'Front Flexed' | 'Side Profile' | 'Back / V-Taper';
  dataUrl: string; // Stored locally in browser storage, never uploaded publicly
  weightKg?: number;
  lightingNotes?: string;
  notes?: string;
}

export interface ApexDetailedBodyMetric {
  id: string;
  date: string;
  weightKg?: number;
  chestCm?: number;
  waistCm?: number;
  shouldersCm?: number;
  armsCm?: number;
  thighsCm?: number;
  notes?: string;
}

export interface ApexAthleteProfile {
  name: string;
  age: number;
  heightCm: number;
  weightKg: number;
  trainingExperience: 'Beginner' | 'Intermediate' | 'Advanced';
  trainingDaysPerWeek: number;
  attendsAcademy: boolean;
  academyName: string;
  academyDefaultTime: string;
  equipment: string[];
  injuriesOrLimitations: string;
  target1600mSeconds: number; // default 330 (5:30)
  baseline1600mSeconds: number | null; // recorded from real test
  dailyWaterGoalMl: number;
  dietaryPreference: 'Vegetarian' | 'Eggetarian' | 'Vegan' | 'Non-Vegetarian';
  selectedExamId: 'army_agniveer_gd' | 'agniveer_vayu' | 'ssc_gd' | 'custom_exam';
  reminders: {
    morningRunTime: string;
    academySessionTime: string;
    preWorkoutMealLeadMins: number;
    waterIntervalHours: number;
    eveningCalisthenicsTime: string;
    skincareEveningTime: string;
    sleepTargetTime: string;
    enabled: boolean;
  };
}

export const DEFAULT_APEX_ATHLETE_PROFILE: ApexAthleteProfile = {
  name: 'Rishi',
  age: 18,
  heightCm: 174,
  weightKg: 64.5,
  trainingExperience: 'Intermediate',
  trainingDaysPerWeek: 6,
  attendsAcademy: true,
  academyName: 'Lakshyaveer Physical Academy, Rewa',
  academyDefaultTime: '05:30 - 07:30',
  equipment: ['Pull-up Bar', 'Parallel Bars', 'Open Ground / Track', 'Resistance Band'],
  injuriesOrLimitations: 'None currently — monitor medial shin load during high-speed track intervals',
  target1600mSeconds: 330, // 5:30.0
  baseline1600mSeconds: 352, // 5:52 baseline logged from academy trial
  dailyWaterGoalMl: 3250,
  dietaryPreference: 'Vegetarian',
  selectedExamId: 'army_agniveer_gd',
  reminders: {
    morningRunTime: '05:15',
    academySessionTime: '05:30',
    preWorkoutMealLeadMins: 45,
    waterIntervalHours: 2,
    eveningCalisthenicsTime: '17:30',
    skincareEveningTime: '21:45',
    sleepTargetTime: '22:30',
    enabled: true,
  },
};

export const INITIAL_APEX_RUN_SESSIONS: ApexRunSessionRecord[] = [
  {
    id: 'run-seed-1',
    date: '2026-10-24',
    timestamp: '2026-10-24T06:10:00.000Z',
    sessionType: 'Timed 1,600m Test',
    trackingMode: 'manual_track',
    distanceMeters: 1600,
    durationSeconds: 352, // 5:52.0 baseline
    targetSeconds: 330, // 5:30.0 target
    averagePaceSecondsPerKm: 220, // 3:40 /km
    averageSpeedKmh: 16.36,
    maxSpeedKmh: 18.2,
    splits: [
      { lapNumber: 1, distanceMeters: 400, cumulativeSeconds: 84, lapSeconds: 84, targetCumulativeSeconds: 82.5 },
      { lapNumber: 2, distanceMeters: 800, cumulativeSeconds: 173, lapSeconds: 89, targetCumulativeSeconds: 165.0 },
      { lapNumber: 3, distanceMeters: 1200, cumulativeSeconds: 265, lapSeconds: 92, targetCumulativeSeconds: 247.5 },
      { lapNumber: 4, distanceMeters: 1600, cumulativeSeconds: 352, lapSeconds: 87, targetCumulativeSeconds: 330.0 },
    ],
    effortRpe: 4,
    surface: 'Dirt / Academy Ground',
    footwearNotes: 'Lightweight road trainers',
    warmUpCompleted: true,
    notes: 'Baseline 1,600m timed trial at Lakshyaveer ground. Lap 3 pace dropped (+9.5s); strong final 200m kick.',
    isPersonalBest1600m: true,
  },
  {
    id: 'run-seed-2',
    date: '2026-10-22',
    timestamp: '2026-10-22T06:00:00.000Z',
    sessionType: 'Interval Training',
    trackingMode: 'manual_track',
    distanceMeters: 1600,
    durationSeconds: 338, // 4 x 400m interval work time
    targetSeconds: 330,
    averagePaceSecondsPerKm: 211.25,
    averageSpeedKmh: 17.04,
    maxSpeedKmh: 19.1,
    splits: [
      { lapNumber: 1, distanceMeters: 400, cumulativeSeconds: 83, lapSeconds: 83, targetCumulativeSeconds: 82.5 },
      { lapNumber: 2, distanceMeters: 800, cumulativeSeconds: 167, lapSeconds: 84, targetCumulativeSeconds: 165.0 },
      { lapNumber: 3, distanceMeters: 1200, cumulativeSeconds: 253, lapSeconds: 86, targetCumulativeSeconds: 247.5 },
      { lapNumber: 4, distanceMeters: 1600, cumulativeSeconds: 338, lapSeconds: 85, targetCumulativeSeconds: 330.0 },
    ],
    effortRpe: 4,
    surface: 'Dirt / Academy Ground',
    warmUpCompleted: true,
    notes: '4 × 400m target-pace intervals with 90s standing recovery between reps.',
    isPersonalBest1600m: false,
  },
];

export const INITIAL_APEX_ACADEMY_LOGS: ApexAcademySessionLog[] = [
  {
    id: 'acad-seed-1',
    date: '2026-10-25',
    academyName: 'Lakshyaveer Physical Academy, Rewa',
    attended: true,
    startTime: '05:30',
    endTime: '07:15',
    runningDistanceMeters: 2400,
    runningTimeSeconds: 585,
    warmUpMobilityDone: true,
    strengthWorkSummary: 'Beam pull-ups (4×8), Knuckle push-ups (3×25), Buddy squats (2×20)',
    drillsDone: ['High Knees', 'A-Skips', '9-ft Ditch Practice', 'Zig-Zag Beam'],
    difficultyRating: 4,
    postSessionFatigue: 3,
    trainerFeedback: 'Keep elbows locked at the bottom of beam pull-ups for rally inspection.',
  },
];

export const INITIAL_APEX_DAILY_CHECKINS: ApexDailyCheckinRecord[] = [
  {
    id: 'chk-seed-1',
    date: new Date().toISOString().slice(0, 10),
    timestamp: new Date().toISOString(),
    sleepHours: 7.5,
    sleepQuality: 4,
    energyLevel: 4,
    moodState: 'focused',
    muscleSoreness: 2,
    soreAreas: ['Calves'],
    fatigueLevel: 2,
    motivationLevel: 5,
    hydrationYesterdayResult: 'met',
    painOrIllnessWarning: 'none',
    completedAcademyToday: true,
    readinessScore: 76,
    directive: 'Reduce intensity by 15–20%',
  },
];

export const INITIAL_APEX_FOOD_DIARY: ApexFoodDiaryEntry[] = [
  {
    id: 'food-seed-1',
    date: new Date().toISOString().slice(0, 10),
    time: '05:00',
    mealTiming: 'Pre-Workout',
    title: 'Pre-Track Ignition',
    foodsIncluded: '1 ripe banana + 6 soaked almonds + 250ml warm water',
    portionNote: 'Light stomach before 1,600m speed work',
    status: 'eaten',
    caloriesValue: 165,
    proteinGrams: 4,
    macroSource: 'indian_home_estimate',
  },
  {
    id: 'food-seed-2',
    date: new Date().toISOString().slice(0, 10),
    time: '08:00',
    mealTiming: 'Post-Workout',
    title: 'Post-Academy Sattu & Sprouts',
    foodsIncluded: '2 tbsp roasted chana sattu shaker + 1 bowl moong sprouts chaat + 100g dahi',
    portionNote: 'Full recovery bowl',
    status: 'eaten',
    caloriesValue: 410,
    proteinGrams: 24,
    macroSource: 'indian_home_estimate',
  },
];

export const INITIAL_APEX_WATER_ENTRIES: ApexWaterEntry[] = [
  { id: 'w-1', date: new Date().toISOString().slice(0, 10), time: '05:05', amountMl: 350, note: 'Morning wake-up hydration' },
  { id: 'w-2', date: new Date().toISOString().slice(0, 10), time: '07:30', amountMl: 500, note: 'Post-Academy Nimbu Pani electrolyte' },
  { id: 'w-3', date: new Date().toISOString().slice(0, 10), time: '11:15', amountMl: 500, note: 'Library study session bottle' },
  { id: 'w-4', date: new Date().toISOString().slice(0, 10), time: '14:30', amountMl: 400, note: 'Post-lunch water' },
];

export const INITIAL_APEX_DETAILED_METRICS: ApexDetailedBodyMetric[] = [
  {
    id: 'dbm-1',
    date: '2026-10-01',
    weightKg: 65.2,
    chestCm: 95.0,
    waistCm: 76.5,
    shouldersCm: 114.0,
    armsCm: 33.5,
    thighsCm: 53.0,
    notes: 'October Week 1 baseline measurement',
  },
  {
    id: 'dbm-2',
    date: '2026-10-25',
    weightKg: 64.5,
    chestCm: 96.5,
    waistCm: 75.0,
    shouldersCm: 115.5,
    armsCm: 34.2,
    thighsCm: 54.0,
    notes: 'Waist tighter by 1.5 cm; upper chest & lats fuller from weighted pull-up volume',
  },
];

export const APEX_EXERCISE_LIBRARY: ApexExerciseGuide[] = [
  {
    id: 'ex-pushup-standard',
    name: 'Strict Military Push-Up',
    category: 'Push',
    difficulty: 'Beginner',
    equipment: 'No Equipment',
    primaryMuscles: ['Pectoralis Major', 'Anterior Deltoids', 'Triceps Brachii'],
    secondaryMuscles: ['Serratus Anterior', 'Transverse Abdominis'],
    startingPosition: 'High plank with hands slightly wider than shoulder-width, fingers splayed, elbows tucked at 45°, glutes and quads locked in a straight line.',
    movementSteps: [
      'Inhale as you lower your body as one rigid unit over 2 seconds until your chest hovers 2 cm above the floor.',
      'Keep forearms vertical and shoulder blades smoothly retracting without flaring elbows to 90°.',
      'Exhale forcefully and drive the floor away to full elbow lockout + slight scapular protraction at the top.',
    ],
    breathingPattern: 'Inhale on 2-second eccentric descent; exhale sharply on concentric press.',
    recommendedSets: 4,
    recommendedRepsOrHold: '20–30 reps',
    defaultTargetReps: 25,
    recommendedRestSeconds: 60,
    regression: 'Incline Push-Up on bench or knee-assisted strict push-up',
    progression: 'Diamond Push-Up or Tempo Pause Push-Up (2s hold at bottom)',
    commonFormErrors: ['Hips sagging toward the floor', 'Elbows flaring out at 90° stressing the rotator cuff', 'Half-reps without chest depth'],
    safetyNote: 'Warm up wrists with 30s circles before high-volume sets.',
    poseSilhouette: 'pushup',
  },
  {
    id: 'ex-pike-pushup',
    name: 'Elevated Pike Push-Up (V-Taper Delts)',
    category: 'Push',
    difficulty: 'Intermediate',
    equipment: 'No Equipment',
    primaryMuscles: ['Anterior & Lateral Deltoids', 'Upper Pectorals', 'Triceps'],
    secondaryMuscles: ['Upper Trapezius', 'Serratus Anterior'],
    startingPosition: 'Inverted V-position with hips piked high, hands shoulder-width apart, heels lifted slightly to stack torso vertically.',
    movementSteps: [
      'Shift your head forward past your fingertips so your head and hands form a tripod triangle.',
      'Lower the crown of your head gently toward the spot in front of your hands.',
      'Press back and up along the same diagonal path until ears finish between your biceps.',
    ],
    breathingPattern: 'Inhale while lowering forward; exhale while pressing back into the pike.',
    recommendedSets: 4,
    recommendedRepsOrHold: '8–12 reps',
    defaultTargetReps: 10,
    recommendedRestSeconds: 75,
    regression: 'Floor Pike Push-Up with wider stance',
    progression: 'Feet-Elevated Box Pike Push-Up -> Wall Handstand Push-Up',
    commonFormErrors: ['Dropping head straight between hands instead of creating a tripod', 'Bending knees excessively'],
    safetyNote: 'Place a folded mat under the target head touch-point.',
    poseSilhouette: 'pushup',
  },
  {
    id: 'ex-parallel-dips',
    name: 'Parallel Bar Dips',
    category: 'Push',
    difficulty: 'Intermediate',
    equipment: 'Parallel Bars',
    primaryMuscles: ['Lower Pectorals', 'Triceps Brachii', 'Anterior Deltoids'],
    secondaryMuscles: ['Pectoralis Minor', 'Rhomboids'],
    startingPosition: 'Support hold on parallel bars with locked elbows, depressed shoulders (active support), and slight 15° forward torso lean.',
    movementSteps: [
      'Lower slowly until shoulder crease descends slightly below elbow level (~90° elbow flexion).',
      'Keep elbows tracking back rather than splaying outward.',
      'Drive palms down into the bars to return to a tall, depressed-scapula lockout.',
    ],
    breathingPattern: 'Inhale at top and during descent; exhale through the sticking point.',
    recommendedSets: 4,
    recommendedRepsOrHold: '10–15 reps',
    defaultTargetReps: 12,
    recommendedRestSeconds: 90,
    regression: 'Bench Dips or Band-Assisted Parallel Bar Dips',
    progression: 'Slow 4-second Eccentric Dips or Weighted Belt Dips',
    commonFormErrors: ['Shrugging shoulders up toward ears', 'Dropping too deep without shoulder mobility'],
    safetyNote: 'Avoid bouncing at the bottom; control the turnaround to protect the sternum.',
    poseSilhouette: 'dip',
  },
  {
    id: 'ex-strict-pullup',
    name: 'Dead-Hang Overhand Pull-Up (Beam Standard)',
    category: 'Pull',
    difficulty: 'Intermediate',
    equipment: 'Pull-up Bar',
    primaryMuscles: ['Latissimus Dorsi', 'Brachioradialis', 'Biceps Brachii'],
    secondaryMuscles: ['Lower Trapezius', 'Rhomboids', 'Hollow Core'],
    startingPosition: 'Full overhand grip slightly wider than shoulders, arms completely straight in dead hang, legs together in hollow-body tension.',
    movementSteps: [
      'Initiate by depressing and retracting shoulder blades (scapular pull) before bending elbows.',
      'Drive elbows down toward your hips until your chin clears the horizontal plane of the bar.',
      'Pause 0.5 seconds at the top, then lower under control for 2 full seconds back to a dead hang.',
    ],
    breathingPattern: 'Exhale powerfully while pulling up; inhale during controlled descent.',
    recommendedSets: 4,
    recommendedRepsOrHold: '8–12 reps',
    defaultTargetReps: 10,
    recommendedRestSeconds: 90,
    regression: 'Australian Bodyweight Rows (Low Bar) or 5-Second Negative Pull-Ups',
    progression: 'Chest-to-Bar Pull-Ups or Archer Pull-Ups',
    commonFormErrors: ['Kipping knees or swinging hips (disqualified in Army Beam test)', 'Not locking elbows at the bottom'],
    safetyNote: 'Army Agniveer Rally requires strict dead-hang to chin-over-beam on command.',
    poseSilhouette: 'pullup',
  },
  {
    id: 'ex-australian-row',
    name: 'Australian Inverted Row (Horizontal Pull)',
    category: 'Pull',
    difficulty: 'Beginner',
    equipment: 'Low Bar / Table',
    primaryMuscles: ['Mid-Back Rhomboids', 'Rear Deltoids', 'Latissimus Dorsi'],
    secondaryMuscles: ['Biceps', 'Erector Spinae'],
    startingPosition: 'Hang underneath a waist-high bar with heels planted, body rigid from ankles to ears.',
    movementSteps: [
      'Squeeze shoulder blades together and pull your sternum directly to the bar.',
      'Hold chest contact for 1 full second while keeping wrists neutral.',
      'Lower smoothly until arms are fully extended.',
    ],
    breathingPattern: 'Exhale as chest meets bar; inhale on release.',
    recommendedSets: 4,
    recommendedRepsOrHold: '12–15 reps',
    defaultTargetReps: 15,
    recommendedRestSeconds: 60,
    regression: 'Walk feet closer to upright angle',
    progression: 'Feet-Elevated Inverted Row or Single-Arm Row Progression',
    commonFormErrors: ['Leading with the chin instead of the sternum', 'Breaking hip extension'],
    safetyNote: 'Essential horizontal pulling balance to keep shoulders healthy during high push-up volume.',
    poseSilhouette: 'pullup',
  },
  {
    id: 'ex-bulgarian-split-squat',
    name: 'Bulgarian Split Squat (1,600m Stride Drive)',
    category: 'Legs',
    difficulty: 'Intermediate',
    equipment: 'No Equipment',
    primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
    secondaryMuscles: ['Hamstrings', 'Calves', 'Hip Stabilizers'],
    startingPosition: 'Stand 2 feet in front of a bench/step with rear laces resting on the elevated surface, torso slight forward lean for glute/quad drive.',
    movementSteps: [
      'Lower your back knee toward the floor over 2 seconds while keeping your front knee tracking over the middle toes.',
      'Drive through the mid-foot of your front leg to return to standing lockout.',
      'Complete all reps on the weaker leg first, then match on the stronger side.',
    ],
    breathingPattern: 'Inhale on descent; exhale driving upward.',
    recommendedSets: 3,
    recommendedRepsOrHold: '12 reps / leg',
    defaultTargetReps: 12,
    recommendedRestSeconds: 75,
    regression: 'Static Split Squat (both feet on floor)',
    progression: 'Plyometric Split Jump or Pistol Squat Progression',
    commonFormErrors: ['Front knee collapsing inward (valgus)', 'Pushing excessively off the back foot'],
    safetyNote: 'Builds unilateral hip extension directly transferable to 400m track acceleration.',
    poseSilhouette: 'squat',
  },
  {
    id: 'ex-hanging-knee-l-sit',
    name: 'Hanging Leg Raise & L-Sit Compression',
    category: 'Core',
    difficulty: 'Intermediate',
    equipment: 'Pull-up Bar',
    primaryMuscles: ['Rectus Abdominis', 'Iliopsoas (Hip Flexors)'],
    secondaryMuscles: ['Obliques', 'Forearm Grip'],
    startingPosition: 'Active hang from pull-up bar with shoulders engaged down away from ears and pelvis tilted slightly posteriorly.',
    movementSteps: [
      'Without swinging, curl your pelvis upward so your knees or straight legs rise to at least 90° (parallel to ground).',
      'Hold for 1 second at peak compression.',
      'Lower legs slowly over 2 seconds without allowing the torso to swing.',
    ],
    breathingPattern: 'Exhale forcefully as pelvis curls up; inhale during controlled lowering.',
    recommendedSets: 4,
    recommendedRepsOrHold: '10–15 reps',
    defaultTargetReps: 12,
    recommendedRestSeconds: 60,
    regression: 'Lying Hollow Body Tuck Crunch',
    progression: 'Toes-to-Bar or Parallel Bar L-Sit Hold (20s)',
    commonFormErrors: ['Using momentum swing', 'Only lifting knees with hip flexors without curling the pelvis'],
    safetyNote: 'Strong hip flexors prevent late-race stride collapse in the final 400m of the 1,600m test.',
    poseSilhouette: 'lsit',
  },
  {
    id: 'ex-runners-mobility-flow',
    name: '1,600m Track Hip, Ankle & Shin Mobility Flow',
    category: 'Mobility / Flexibility',
    difficulty: 'Beginner',
    equipment: 'No Equipment',
    primaryMuscles: ['Tibialis Anterior', 'Soleus / Gastrocnemius', 'Hip Flexors & Thoracic Spine'],
    secondaryMuscles: ['Gluteus Medius', 'Hamstrings'],
    startingPosition: 'Half-kneeling lunge on a mat or soft grass.',
    movementSteps: [
      'Perform 10 wall ankle dorsiflexion knee-to-wall pulses per side to unlock Achilles elasticity.',
      'Perform 25 Tibialis raises (back against wall, heels out, lift toes high) to bulletproof shins against shin splints.',
      'Hold World’s Greatest Lunge with Thoracic Rotation for 5 deep breaths per side.',
    ],
    breathingPattern: 'Slow nasal inhale (4s) and extended exhale (6s) into end-range stretch.',
    recommendedSets: 2,
    recommendedRepsOrHold: '8 mins flow',
    defaultTargetReps: 10,
    recommendedRestSeconds: 30,
    regression: 'Reduce range of motion to 100% pain-free zone',
    progression: 'Cossack Squats + Jefferson Curl Mobility',
    commonFormErrors: ['Rushing reps before tissues relax', 'Letting heel lift during ankle dorsiflexion'],
    safetyNote: 'Mandatory pre-run & post-run shin-splint prevention protocol.',
    poseSilhouette: 'mobility',
  },
];

export const APEX_WORKOUT_TEMPLATES: ApexWorkoutTemplate[] = [
  {
    id: 'tpl-push-aesthetics',
    title: 'Upper Chest, Shoulder Width & Triceps Push',
    category: 'Push',
    subtitle: 'Builds aesthetic collar-bone fullness and pressing endurance',
    estimatedMinutes: 38,
    difficulty: 'Intermediate',
    exercises: [
      { exerciseId: 'ex-pike-pushup', name: 'Elevated Pike Push-Up (V-Taper Delts)', sets: 4, targetReps: 10, restSeconds: 75 },
      { exerciseId: 'ex-parallel-dips', name: 'Parallel Bar Dips', sets: 4, targetReps: 12, restSeconds: 90 },
      { exerciseId: 'ex-pushup-standard', name: 'Strict Military Push-Up', sets: 4, targetReps: 25, restSeconds: 60 },
    ],
  },
  {
    id: 'tpl-pull-vtaper',
    title: 'V-Taper Lats & Rally Beam Pull Mastery',
    category: 'Pull',
    subtitle: 'Targets 10+ strict dead-hang beam pull-ups and upper-back thickness',
    estimatedMinutes: 35,
    difficulty: 'Intermediate',
    exercises: [
      { exerciseId: 'ex-strict-pullup', name: 'Dead-Hang Overhand Pull-Up (Beam Standard)', sets: 4, targetReps: 10, restSeconds: 90 },
      { exerciseId: 'ex-australian-row', name: 'Australian Inverted Row (Horizontal Pull)', sets: 4, targetReps: 15, restSeconds: 60 },
      { exerciseId: 'ex-hanging-knee-l-sit', name: 'Hanging Leg Raise & L-Sit Compression', sets: 3, targetReps: 12, restSeconds: 60 },
    ],
  },
  {
    id: 'tpl-legs-stride',
    title: '1,600m Stride Power, Shins & Core',
    category: 'Legs',
    subtitle: 'Unilateral leg drive and shin-splint resilience for 5:30 pace',
    estimatedMinutes: 32,
    difficulty: 'Intermediate',
    exercises: [
      { exerciseId: 'ex-bulgarian-split-squat', name: 'Bulgarian Split Squat (1,600m Stride Drive)', sets: 3, targetReps: 12, restSeconds: 75 },
      { exerciseId: 'ex-hanging-knee-l-sit', name: 'Hanging Leg Raise & L-Sit Compression', sets: 4, targetReps: 12, restSeconds: 60 },
      { exerciseId: 'ex-runners-mobility-flow', name: '1,600m Track Hip, Ankle & Shin Mobility Flow', sets: 2, targetReps: 10, restSeconds: 30 },
    ],
  },
];

export const APEX_MEAL_RECOMMENDATIONS: ApexMealSuggestion[] = [
  {
    id: 'meal-prerun-fast',
    timingCategory: 'Pre-Run (30–60m)',
    title: 'Track Ignition: Banana + Soaked Almonds + Warm Water',
    hindiName: 'केला और भीगे बादाम',
    dietaryTag: 'Vegan',
    prepMinutes: 3,
    digestionSpeed: 'Fast (Light)',
    ingredients: ['1 medium ripe banana', '6 peeled overnight-soaked almonds', '250ml warm water or black coffee (optional)'],
    whyItWorks: 'Provides ~28g rapid glucose for 1,600m glycolytic output with zero stomach sloshing or cramping on lap 3.',
    approxCalories: 165,
    approxProteinGrams: 4,
    hydrationPairing: '250ml plain water 30 mins before warm-up.',
  },
  {
    id: 'meal-prerun-sustained',
    timingCategory: 'Pre-Run (1–2h)',
    title: 'Light Vegetable Poha or Daliya with Peanuts',
    hindiName: 'हल्का पोहा या दलिया',
    dietaryTag: 'Vegetarian',
    prepMinutes: 12,
    digestionSpeed: 'Moderate (Sustained)',
    ingredients: ['1 medium bowl flattened rice (poha) or broken wheat (daliya)', '1 tbsp roasted peanuts', 'Lemon squeeze & curry leaves'],
    whyItWorks: 'Replenishes liver and muscle glycogen steadily before longer 4–5 km endurance runs or full academy mornings.',
    approxCalories: 290,
    approxProteinGrams: 8,
    hydrationPairing: '300ml water with a pinch of rock salt (sendha namak).',
  },
  {
    id: 'meal-postrun-sattu',
    timingCategory: 'Post-Run Recovery',
    title: 'Bihari/MP Chana Sattu Cooler + Moong Sprouts Chaat',
    hindiName: 'चना सत्तू और अंकुरित मूंग चाट',
    dietaryTag: 'Vegetarian',
    prepMinutes: 5,
    digestionSpeed: 'Fast (Light)',
    ingredients: ['3 tbsp roasted gram sattu in 350ml water', '1 bowl steamed sprouted green moong', '100g fresh curd (dahi)', 'Black salt, roasted jeera, lemon'],
    whyItWorks: 'Restores sweat electrolytes immediately while delivering bioavailable plant protein and complex carbs after morning PT.',
    approxCalories: 410,
    approxProteinGrams: 24,
    hydrationPairing: '500ml Nimbu Pani (lemon + pinch of salt + 1 tsp jaggery/honey).',
  },
  {
    id: 'meal-precali',
    timingCategory: 'Pre-Calisthenics',
    title: 'Sweet Potato (Shakarkandi) or Oats + Peanut Butter',
    hindiName: 'शकरकंद या ओट्स पीनट बटर',
    dietaryTag: 'Vegetarian',
    prepMinutes: 8,
    digestionSpeed: 'Moderate (Sustained)',
    ingredients: ['150g boiled sweet potato OR 45g oats in warm milk', '1 tbsp natural peanut butter', 'Pinch of cinnamon'],
    whyItWorks: 'Sustains ATP-CP and glycogen stores across 40 minutes of pull-ups, dips, and pike progressions without heaviness.',
    approxCalories: 320,
    approxProteinGrams: 11,
    hydrationPairing: '300ml water 30 minutes prior to first set.',
  },
  {
    id: 'meal-postcali-paneer',
    timingCategory: 'Post-Calisthenics',
    title: 'Paneer Bhurji / Soya Chunk Curry + 2 Phulka Rotis + Dal',
    hindiName: 'पनीर भुर्जी / सोया बड़ी, दाल और रोटी',
    dietaryTag: 'Vegetarian',
    prepMinutes: 20,
    digestionSpeed: 'Slow (Recovery)',
    ingredients: ['120g fresh low-fat paneer or 45g dry soya chunks boiled', '1 bowl yellow toor/moong dal', '2 whole-wheat rotis', 'Cucumber-carrot kachumber salad'],
    whyItWorks: 'Complete amino-acid profile (leucine-rich dairy + legume combination) to repair myofibrillar damage overnight.',
    approxCalories: 580,
    approxProteinGrams: 34,
    hydrationPairing: '1 glass buttermilk (chaas) or 350ml water 30 mins after meal.',
  },
  {
    id: 'meal-rest-haldi',
    timingCategory: 'Rest & Evening',
    title: 'Warm Haldi Doodh (Turmeric Milk) + 2 Dates & Walnuts',
    hindiName: 'हल्दी दूध, खजूर और अखरोट',
    dietaryTag: 'Vegetarian',
    prepMinutes: 5,
    digestionSpeed: 'Slow (Recovery)',
    ingredients: ['250ml warm toned milk', '1/4 tsp turmeric + pinch of black pepper', '2 khajoor (dates) + 3 walnut halves'],
    whyItWorks: 'Casein protein feeds muscle recovery during 8 hours of sleep while curcumin + piperine supports tendon and joint recovery.',
    approxCalories: 240,
    approxProteinGrams: 10,
    hydrationPairing: 'Counts as 250ml toward daily fluid intake.',
  },
];

export const APEX_EXAM_PROFILES: ExamProfileConfig[] = [
  {
    id: 'army_agniveer_gd',
    title: 'Army Agniveer GD (General Duty)',
    authority: 'Indian Army · Join Indian Army Rally',
    recruitmentCycle: '2026–2027 CEE & Phase-II Rally',
    officialSourceUrl: 'https://joinindianarmy.nic.in',
    lastVerifiedDate: '2026-10-01',
    verificationStatus: 'Official Notification Baseline',
    notes: 'Group I (up to 5:30) awards full 60 marks in 1.6 km run; Group II (5:31 to 5:45) awards 48 marks. 10 Beam Pull-ups award full 40 marks.',
    events: [
      {
        id: 'run_1600m',
        eventName: '1,600 m Rally Run',
        unit: 'seconds',
        officialStandardValue: 345, // 5:45 Group II qualifying cutoff
        officialExcellentValue: 330, // 5:30 Group I full marks
        officialDisplay: 'Group I: ≤ 5:30 (60m) | Group II: ≤ 5:45 (48m)',
        personalTargetValue: 330, // 5:30
        personalTargetDisplay: '5:30 (Group I Max)',
        lowerIsBetter: true,
      },
      {
        id: 'pullups_beam',
        eventName: 'Beam Pull-Ups (Under/Overhand)',
        unit: 'reps',
        officialStandardValue: 6, // Minimum qualifying (16 marks)
        officialExcellentValue: 10, // Full 40 marks
        officialDisplay: 'Min 6 reps (16m) | 10 reps (Full 40m)',
        personalTargetValue: 12,
        personalTargetDisplay: '12 strict reps',
        lowerIsBetter: false,
      },
      {
        id: 'ditch_jump_ft',
        eventName: '9 Feet Ditch Jump',
        unit: 'feet',
        officialStandardValue: 9,
        officialDisplay: '9 ft Ditch (Qualifying)',
        personalTargetValue: 10,
        personalTargetDisplay: '10 ft clean clearance',
        lowerIsBetter: false,
      },
    ],
  },
  {
    id: 'agniveer_vayu',
    title: 'Agniveer Vayu (Indian Air Force)',
    authority: 'Indian Air Force · CASB Phase-II PFT',
    recruitmentCycle: 'Intake 01/2027 & 02/2027',
    officialSourceUrl: 'https://agnipathvayu.cdac.in',
    lastVerifiedDate: '2026-10-01',
    verificationStatus: 'Official Notification Baseline',
    notes: 'Phase-II Physical Fitness Test (PFT) includes 1.6 km run followed by 10 Push-ups, 10 Sit-ups, and 20 Squats within stipulated 1-minute windows.',
    events: [
      {
        id: 'run_1600m',
        eventName: '1,600 m PFT Run',
        unit: 'seconds',
        officialStandardValue: 420, // 7:00 official cutoff for male candidates (<21 yrs)
        officialExcellentValue: 330,
        officialDisplay: '≤ 7:00 (Qualifying PFT)',
        personalTargetValue: 330, // 5:30 personal target
        personalTargetDisplay: '5:30 (Apex Target)',
        lowerIsBetter: true,
      },
      {
        id: 'pushups_max',
        eventName: 'PFT Push-Ups (1 min window)',
        unit: 'reps',
        officialStandardValue: 10,
        officialDisplay: '10 reps (with hold on command)',
        personalTargetValue: 40,
        personalTargetDisplay: '40 strict reps',
        lowerIsBetter: false,
      },
      {
        id: 'situps_max',
        eventName: 'PFT Bent-Knee Sit-Ups (1 min)',
        unit: 'reps',
        officialStandardValue: 10,
        officialDisplay: '10 reps',
        personalTargetValue: 35,
        personalTargetDisplay: '35 reps',
        lowerIsBetter: false,
      },
      {
        id: 'squats_max',
        eventName: 'PFT Baithaks / Squats (1 min)',
        unit: 'reps',
        officialStandardValue: 20,
        officialDisplay: '20 reps',
        personalTargetValue: 45,
        personalTargetDisplay: '45 reps',
        lowerIsBetter: false,
      },
    ],
  },
  {
    id: 'ssc_gd',
    title: 'SSC GD Constable (CAPF / Rifles)',
    authority: 'Staff Selection Commission · PET / PST',
    recruitmentCycle: '2026–2027 Examination',
    officialSourceUrl: 'https://ssc.gov.in',
    lastVerifiedDate: '2026-10-01',
    verificationStatus: 'Official Notification Baseline',
    notes: 'Male PET requires 5 km run in 24 minutes (non-Ladakh regions) plus PST chest standard of 80 cm unexpanded with 5 cm minimum expansion.',
    events: [
      {
        id: 'run_5km_mins',
        eventName: '5 km Endurance Run',
        unit: 'minutes',
        officialStandardValue: 24,
        officialDisplay: '≤ 24.0 mins (5,000 m)',
        personalTargetValue: 21.5,
        personalTargetDisplay: '21.5 mins',
        lowerIsBetter: true,
      },
      {
        id: 'run_1600m',
        eventName: '1,600 m Speed Benchmark',
        unit: 'seconds',
        officialStandardValue: 390, // 6:30 benchmark
        officialDisplay: '≤ 6:30 pace reserve',
        personalTargetValue: 330,
        personalTargetDisplay: '5:30',
        lowerIsBetter: true,
      },
      {
        id: 'chest_cm',
        eventName: 'Chest Measurement (PST)',
        unit: 'meters', // displayed via custom unit note
        officialStandardValue: 80,
        officialDisplay: '80 cm (+5 cm expansion)',
        personalTargetValue: 96,
        personalTargetDisplay: '96 cm aesthetic chest',
        lowerIsBetter: false,
      },
    ],
  },
];

export interface WeeklyRunningPlanDay {
  day: string;
  sessionTitle: string;
  sessionType: string;
  targetPaceOrSplits: string;
  focusCue: string;
  recoveryNote: string;
}

export const APEX_WEEKLY_RUNNING_PLAN: WeeklyRunningPlanDay[] = [
  {
    day: 'Monday',
    sessionTitle: '400m Target-Pace Repeats (6 × 400m)',
    sessionType: 'Interval Speed',
    targetPaceOrSplits: '1:22.0 – 1:23.0 per 400m lap (90s walk/jog rest)',
    focusCue: 'Relaxed jaw and shoulders; high cadence (180+ spm) on laps 4–6.',
    recoveryNote: '10-minute calf & tibialis cooldown stretch.',
  },
  {
    day: 'Tuesday',
    sessionTitle: 'Easy Aerobic Base + Cadence Strides',
    sessionType: 'Easy Endurance',
    targetPaceOrSplits: '3.2 km @ 4:45–5:00 /km + 4 × 80m strides',
    focusCue: 'Nasal breathing for first 2 km; mid-foot landing directly under hips.',
    recoveryNote: 'Afternoon Push Calisthenics allowed.',
  },
  {
    day: 'Wednesday',
    sessionTitle: '800m Race-Pace Stamina (3 × 800m)',
    sessionType: 'Threshold / Stamina',
    targetPaceOrSplits: '2:45.0 per 800m rep (2.5 min recovery)',
    focusCue: 'Prevent the Lap-3 slowdown by driving elbows back on the second 400m.',
    recoveryNote: 'Extra 500ml Nimbu Pani electrolyte post-session.',
  },
  {
    day: 'Thursday',
    sessionTitle: 'Active Recovery, Shin Prehab & Technique Drills',
    sessionType: 'Mobility & Drills',
    targetPaceOrSplits: '20 min A-skips, B-skips, Ankling, Wall Tibialis Raises',
    focusCue: 'Zero impact fatigue; restore ankle stiffness and hip extension.',
    recoveryNote: 'Evening V-Taper Pull Calisthenics focus.',
  },
  {
    day: 'Friday',
    sessionTitle: 'Broken 1,600m Predictor (1,200m + 400m)',
    sessionType: 'Race Simulation',
    targetPaceOrSplits: '1,200m in 4:07.5 -> 60s rest -> Final 400m in <1:20.0',
    focusCue: 'Hold form when lactate builds at 1,000m; kick hard on final 200m.',
    recoveryNote: 'Early sleep target (22:15) before Saturday trial.',
  },
  {
    day: 'Saturday',
    sessionTitle: 'Timed 1,600m Trial or 5 km Academy Long Run',
    sessionType: 'Timed Benchmark / Stamina',
    targetPaceOrSplits: '1,600m Full Test (Target: 5:30) or 5 km < 23:00',
    focusCue: 'Even splits: 1:22.5 / 2:45.0 / 4:07.5 / 5:30.0. Do not sprint first 200m in 35s.',
    recoveryNote: 'Full post-run Sattu & Sprouts recovery meal.',
  },
  {
    day: 'Sunday',
    sessionTitle: 'Full Systemic Recovery & Mobility',
    sessionType: 'Rest Day',
    targetPaceOrSplits: '15 min gentle walk + foam roll / hip flexor decompression',
    focusCue: 'Let tendons, shins, and central nervous system supercompensate.',
    recoveryNote: 'Review weekly Operation Report & prep Monday gear.',
  },
];
