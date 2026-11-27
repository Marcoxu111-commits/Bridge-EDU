import type { DiagnosticItem, DiagnosticSubject } from "@/lib/types";

export interface GradeBand {
  key: string;
  label: string;
  grades: number[];
}

export const GRADE_BANDS: GradeBand[] = [
  { key: "primary", label: "Grades 1–3", grades: [1, 2, 3] },
  { key: "elementary", label: "Grades 4–6", grades: [4, 5, 6] },
  { key: "middle", label: "Grades 7–8", grades: [7, 8] },
  { key: "senior", label: "Grades 9–10", grades: [9, 10] },
];

export function bandForGrade(grade: number): GradeBand {
  const band = GRADE_BANDS.find((b) => b.grades.includes(grade));
  return band ?? GRADE_BANDS[GRADE_BANDS.length - 1];
}

export const SUBJECT_LABELS: Record<DiagnosticSubject, string> = {
  math: "Math",
  english: "English",
};

function mathPrimary(): DiagnosticItem[] {
  return [
    {
      id: "math-primary-1",
      skill: "Number sense",
      question: "Which number comes right after 19?",
      choices: ["18", "20", "21", "90"],
      answer: 1,
      explanation: "Numbers count up one at a time: 19, 20, 21.",
    },
    {
      id: "math-primary-2",
      skill: "Place value",
      question: "In the number 47, which digit is in the tens place?",
      choices: ["4", "7", "47", "74"],
      answer: 0,
      explanation: "The first digit (4) counts how many tens there are.",
    },
    {
      id: "math-primary-3",
      skill: "Word problems",
      question: "Maya has 12 stickers and gives 4 to her friend. How many stickers does Maya have left?",
      choices: ["6", "8", "12", "16"],
      answer: 1,
      explanation: "12 − 4 = 8.",
    },
    {
      id: "math-primary-4",
      skill: "Fractions",
      question: "If you cut an apple into 2 equal pieces, each piece is:",
      choices: ["a quarter", "a third", "a half", "a whole"],
      answer: 2,
      explanation: "2 equal pieces means each piece is one half.",
    },
    {
      id: "math-primary-5",
      skill: "Patterns",
      question: "What number is missing? 2, 4, 6, __, 10",
      choices: ["5", "7", "8", "9"],
      answer: 2,
      explanation: "The pattern counts up by 2 each time, so 6 + 2 = 8.",
    },
    {
      id: "math-primary-6",
      skill: "Measurement",
      question: "Which unit would you use to measure how heavy an apple is?",
      choices: ["grams", "kilometres", "litres", "hours"],
      answer: 0,
      explanation: "Weight of small objects is measured in grams; litres measure liquid, kilometres measure distance, hours measure time.",
    },
    {
      id: "math-primary-7",
      skill: "Time",
      question: "How many minutes are in one hour?",
      choices: ["30", "45", "60", "100"],
      answer: 2,
      explanation: "One hour is 60 minutes.",
    },
    {
      id: "math-primary-8",
      skill: "Geometry",
      question: "How many sides does a triangle have?",
      choices: ["2", "3", "4", "5"],
      answer: 1,
      explanation: "Tri- means three: a triangle has 3 sides.",
    },
  ];
}

function mathElementary(): DiagnosticItem[] {
  return [
    {
      id: "math-elem-1",
      skill: "Fractions",
      question: "Which fraction is equivalent to 1/2?",
      choices: ["2/3", "3/4", "4/8", "3/5"],
      answer: 2,
      explanation: "4/8 simplifies to 1/2 because both numbers divide by 4.",
    },
    {
      id: "math-elem-2",
      skill: "Rounding & estimation",
      question: "What is 346 rounded to the nearest ten?",
      choices: ["300", "340", "350", "400"],
      answer: 2,
      explanation: "346 is closer to 350 than to 340, so it rounds up to 350.",
    },
    {
      id: "math-elem-3",
      skill: "Multiplication & division",
      question: "A pack has 6 pens. How many pens are in 8 packs?",
      choices: ["14", "42", "48", "68"],
      answer: 2,
      explanation: "6 × 8 = 48.",
    },
    {
      id: "math-elem-4",
      skill: "Word problems",
      question: "Sam reads 15 pages each day. How many pages does Sam read in 5 days?",
      choices: ["20", "55", "75", "150"],
      answer: 2,
      explanation: "15 × 5 = 75 pages.",
    },
    {
      id: "math-elem-5",
      skill: "Decimals",
      question: "Which number is larger: 0.5 or 0.45?",
      choices: ["0.45", "0.5", "They are equal", "Cannot compare"],
      answer: 1,
      explanation: "0.5 = 0.50, and 0.50 is greater than 0.45.",
    },
    {
      id: "math-elem-6",
      skill: "Geometry & measurement",
      question: "What is the perimeter of a rectangle that is 5 cm long and 3 cm wide?",
      choices: ["8 cm", "15 cm", "16 cm", "30 cm"],
      answer: 2,
      explanation: "Perimeter is all sides added: 5 + 3 + 5 + 3 = 16 cm.",
    },
    {
      id: "math-elem-7",
      skill: "Ratios & percent",
      question: "What is 25% of 80?",
      choices: ["16", "20", "25", "40"],
      answer: 1,
      explanation: "25% is one quarter, and one quarter of 80 is 20.",
    },
    {
      id: "math-elem-8",
      skill: "Data & probability",
      question: "In the list 3, 7, 7, 10, what is the mode (the number that appears most)?",
      choices: ["3", "7", "9", "10"],
      answer: 1,
      explanation: "7 appears twice, more than any other number.",
    },
  ];
}

function mathMiddle(): DiagnosticItem[] {
  return [
    {
      id: "math-mid-1",
      skill: "Integers",
      question: "What is −7 + 12?",
      choices: ["−19", "−5", "5", "19"],
      answer: 2,
      explanation: "Starting at −7 and moving up 12 lands on 5.",
    },
    {
      id: "math-mid-2",
      skill: "Fractions",
      question: "What is 2/3 + 1/6?",
      choices: ["3/9", "1/2", "5/6", "7/6"],
      answer: 2,
      explanation: "2/3 = 4/6, and 4/6 + 1/6 = 5/6.",
    },
    {
      id: "math-mid-3",
      skill: "Algebra",
      question: "Solve for x: 3x + 4 = 19",
      choices: ["x = 3", "x = 5", "x = 7", "x = 15"],
      answer: 1,
      explanation: "Subtract 4 from both sides (3x = 15), then divide by 3: x = 5.",
    },
    {
      id: "math-mid-4",
      skill: "Proportions",
      question: "If 3 pencils cost $2.10, how much do 5 pencils cost?",
      choices: ["$3.00", "$3.50", "$4.10", "$10.50"],
      answer: 1,
      explanation: "One pencil costs $0.70, so 5 pencils cost $3.50.",
    },
    {
      id: "math-mid-5",
      skill: "Percent",
      question: "A $40 shirt is on sale for 25% off. What is the sale price?",
      choices: ["$10", "$25", "$30", "$35"],
      answer: 2,
      explanation: "25% of $40 is $10, and $40 − $10 = $30.",
    },
    {
      id: "math-mid-6",
      skill: "Geometry",
      question: "Two angles of a triangle are 40° and 60°. What is the third angle?",
      choices: ["60°", "80°", "100°", "260°"],
      answer: 1,
      explanation: "Angles in a triangle add to 180°: 180 − 40 − 60 = 80°.",
    },
    {
      id: "math-mid-7",
      skill: "Exponents",
      question: "What is 2³ × 2²?",
      choices: ["2⁵ = 32", "2⁶ = 64", "4⁵ = 1024", "4⁶ = 4096"],
      answer: 0,
      explanation: "When multiplying powers with the same base, add the exponents: 2³ × 2² = 2⁵ = 32.",
    },
    {
      id: "math-mid-8",
      skill: "Data & probability",
      question: "A bag has 3 red and 5 blue marbles. What is the probability of picking red?",
      choices: ["3/5", "3/8", "5/8", "1/2"],
      answer: 1,
      explanation: "There are 8 marbles in total and 3 are red, so the probability is 3/8.",
    },
  ];
}

function mathSenior(): DiagnosticItem[] {
  return [
    {
      id: "math-sen-1",
      skill: "Linear equations",
      question: "Solve: 2(x + 3) = 14",
      choices: ["x = 2", "x = 4", "x = 7", "x = 10"],
      answer: 1,
      explanation: "Divide both sides by 2: x + 3 = 7, so x = 4.",
    },
    {
      id: "math-sen-2",
      skill: "Linear relations",
      question: "What is the slope of the line through (1, 2) and (3, 10)?",
      choices: ["2", "4", "5", "8"],
      answer: 1,
      explanation: "Slope = rise/run = (10 − 2)/(3 − 1) = 8/2 = 4.",
    },
    {
      id: "math-sen-3",
      skill: "Exponent laws",
      question: "Simplify: (x²)³",
      choices: ["x⁵", "x⁶", "x⁸", "x⁹"],
      answer: 1,
      explanation: "When a power is raised to another power, multiply the exponents: 2 × 3 = 6.",
    },
    {
      id: "math-sen-4",
      skill: "Systems of equations",
      question: "Where do the lines y = x and y = 2x − 3 intersect?",
      choices: ["(1, 1)", "(2, 2)", "(3, 3)", "(6, 6)"],
      answer: 2,
      explanation: "Set x = 2x − 3, which gives x = 3, so the point is (3, 3).",
    },
    {
      id: "math-sen-5",
      skill: "Quadratics",
      question: "What are the roots of x² − 5x + 6 = 0?",
      choices: ["1 and 6", "2 and 3", "−2 and −3", "5 and 6"],
      answer: 1,
      explanation: "Factor: (x − 2)(x − 3) = 0, so x = 2 or x = 3.",
    },
    {
      id: "math-sen-6",
      skill: "Trigonometry",
      question: "In a right triangle, sin θ = 3/5. If the hypotenuse is 10, how long is the opposite side?",
      choices: ["4", "6", "8", "15"],
      answer: 1,
      explanation: "sin θ = opposite/hypotenuse, so 3/5 = opposite/10 and the opposite side is 6.",
    },
    {
      id: "math-sen-7",
      skill: "Linear relations",
      question: "A line has slope −2 and passes through (0, 5). At which point does it cross the x-axis?",
      choices: ["(2, 0)", "(2.5, 0)", "(5, 0)", "(−5, 0)"],
      answer: 1,
      explanation: "The line is y = −2x + 5. Setting y = 0 gives x = 2.5.",
    },
    {
      id: "math-sen-8",
      skill: "Data management",
      question: "What is the mean of 4, 8, 9, and 15?",
      choices: ["8", "9", "10", "36"],
      answer: 1,
      explanation: "The sum is 36 and there are 4 values, so the mean is 36 ÷ 4 = 9.",
    },
  ];
}

function englishPrimary(): DiagnosticItem[] {
  return [
    {
      id: "eng-primary-1",
      skill: "Phonics & rhyming",
      question: "Which word rhymes with 'cat'?",
      choices: ["cut", "hat", "cot", "cart"],
      answer: 1,
      explanation: "Hat ends with the same middle and ending sounds as cat.",
    },
    {
      id: "eng-primary-2",
      skill: "Vocabulary",
      question: "Which word means the opposite of 'big'?",
      choices: ["tall", "small", "large", "wide"],
      answer: 1,
      explanation: "Opposites: big and small.",
    },
    {
      id: "eng-primary-3",
      skill: "Reading comprehension",
      question: "Ben kicked the ball. It flew over the fence. What did Ben kick?",
      choices: ["The fence", "The ball", "Ben", "Nothing"],
      answer: 1,
      explanation: "The passage says Ben kicked the ball.",
    },
    {
      id: "eng-primary-4",
      skill: "Grammar",
      question: "Choose the right word: The dogs ___ barking.",
      choices: ["is", "am", "are", "be"],
      answer: 2,
      explanation: "More than one dog needs 'are'.",
    },
    {
      id: "eng-primary-5",
      skill: "Punctuation",
      question: "Which sentence is written correctly?",
      choices: [
        "where is my backpack",
        "Where is my backpack?",
        "where is my backpack?",
        "Where is my backpack",
      ],
      answer: 1,
      explanation: "Sentences start with a capital letter and questions end with a question mark.",
    },
    {
      id: "eng-primary-6",
      skill: "Spelling",
      question: "Which word is spelled correctly?",
      choices: ["frend", "freind", "friend", "frienf"],
      answer: 2,
      explanation: "Remember: i before e, except after c — friend.",
    },
    {
      id: "eng-primary-7",
      skill: "Main idea",
      question: "Anna planted seeds, watered them every day, and waited for sprouts. What is the story mostly about?",
      choices: ["Buying shoes", "Growing a garden", "A rainy day", "A lost dog"],
      answer: 1,
      explanation: "Planting, watering and waiting for sprouts are all about growing a garden.",
    },
    {
      id: "eng-primary-8",
      skill: "Sequencing",
      question: "A hen lays an egg, the egg hatches, and the chick grows. Which happens FIRST?",
      choices: ["The chick grows", "The egg hatches", "The hen lays an egg", "They all happen at once"],
      answer: 2,
      explanation: "The story starts with the hen laying an egg.",
    },
  ];
}

function englishElementary(): DiagnosticItem[] {
  return [
    {
      id: "eng-elem-1",
      skill: "Vocabulary in context",
      question: "In the sentence 'The rain was relentless — it never stopped', what does relentless mean?",
      choices: ["Gentle", "Not stopping", "Very loud", "Cold"],
      answer: 1,
      explanation: "The words after the dash explain it: the rain never stopped.",
    },
    {
      id: "eng-elem-2",
      skill: "Reading comprehension",
      question: "Every morning, Omar jogged past the bakery. The smell of fresh bread always made him hungry. What made Omar hungry?",
      choices: ["His breakfast", "Jogging", "The smell of bread", "The morning"],
      answer: 2,
      explanation: "The passage says the smell of fresh bread made him hungry.",
    },
    {
      id: "eng-elem-3",
      skill: "Grammar",
      question: "Choose the correct verb: Neither of the boys ___ late.",
      choices: ["are", "were", "was", "have been"],
      answer: 2,
      explanation: "'Neither' is singular, so it takes 'was'.",
    },
    {
      id: "eng-elem-4",
      skill: "Punctuation",
      question: "Which phrase needs an apostrophe?",
      choices: ["The dogs leash", "The dog's leash", "The dogs leashes", "Dogs"],
      answer: 1,
      explanation: "The leash belongs to one dog, so it is the dog's leash.",
    },
    {
      id: "eng-elem-5",
      skill: "Main idea",
      question: "A paragraph explains that bees carry pollen, help plants grow, and make honey. What is the paragraph mostly about?",
      choices: ["Making honey", "Why bees are helpful", "Plants that die", "Where bees live"],
      answer: 1,
      explanation: "Every sentence shows a way bees help, so the main idea is why bees are helpful.",
    },
    {
      id: "eng-elem-6",
      skill: "Inference",
      question: "Sara looked at the dark clouds and grabbed an umbrella. Why did she grab an umbrella?",
      choices: ["It was sunny", "She thought it might rain", "She was cold", "She lost it"],
      answer: 1,
      explanation: "Dark clouds suggest rain, so she prepared for it.",
    },
    {
      id: "eng-elem-7",
      skill: "Writing structure",
      question: "Which sentence would best START a paragraph about a camping trip?",
      choices: [
        "That is why I love camping.",
        "Last summer, we packed the car and drove to Pine Lake.",
        "The fish was huge, but we released it.",
        "Next time I will bring bug spray.",
      ],
      answer: 1,
      explanation: "A paragraph should open by introducing the topic, time and place.",
    },
    {
      id: "eng-elem-8",
      skill: "Word choice",
      question: "Which word is most precise? The lion moved ___ through the tall grass.",
      choices: ["fast", "really", "silently", "stuff"],
      answer: 2,
      explanation: "Silently paints a clear picture of how the lion moved.",
    },
  ];
}

function englishMiddle(): DiagnosticItem[] {
  return [
    {
      id: "eng-mid-1",
      skill: "Vocabulary in context",
      question: "The scientist was skeptical of the surprising results. Skeptical means:",
      choices: ["Excited", "Doubtful", "Angry", "Confident"],
      answer: 1,
      explanation: "Being skeptical means doubting something until there is proof.",
    },
    {
      id: "eng-mid-2",
      skill: "Inference",
      question: "Leo kept checking the clock and read his speech twice more. What can you infer?",
      choices: ["Leo is nervous about presenting", "Leo loves reading", "Leo is finished early", "Leo forgot his speech"],
      answer: 0,
      explanation: "Checking the clock and rereading suggest nervousness about presenting.",
    },
    {
      id: "eng-mid-3",
      skill: "Figurative language",
      question: "'The wind whispered through the trees.' This sentence uses:",
      choices: ["Simile", "Personification", "Alliteration", "Hyperbole"],
      answer: 1,
      explanation: "Whispering is a human action given to the wind: personification.",
    },
    {
      id: "eng-mid-4",
      skill: "Grammar",
      question: "Which sentence has correct subject–verb agreement?",
      choices: [
        "Each of the students have a locker.",
        "Each of the students has a locker.",
        "Each of the students were late.",
        "Each of the students are here.",
      ],
      answer: 1,
      explanation: "'Each' is singular and takes 'has'.",
    },
    {
      id: "eng-mid-5",
      skill: "Punctuation",
      question: "Which sentence is punctuated correctly?",
      choices: [
        "After the game we went for pizza.",
        "After the game, we went for pizza.",
        "After, the game we went for pizza.",
        "After the game; we went for pizza.",
      ],
      answer: 1,
      explanation: "An introductory phrase is followed by a comma.",
    },
    {
      id: "eng-mid-6",
      skill: "Text evidence",
      question: "Which detail best shows that Maya was determined?",
      choices: [
        "She owned a violin.",
        "She practiced every night, even with a sore finger.",
        "Her teacher was proud of her.",
        "She liked music class.",
      ],
      answer: 1,
      explanation: "Determination shows through effort despite difficulty.",
    },
    {
      id: "eng-mid-7",
      skill: "Writing structure",
      question: "Which is the strongest topic sentence for a persuasive paragraph?",
      choices: [
        "School libraries are rooms with books.",
        "I will talk about libraries now.",
        "School libraries should stay open after class so every student can study.",
        "Libraries are okay I guess.",
      ],
      answer: 2,
      explanation: "It states a clear opinion and a reason, which invites supporting evidence.",
    },
    {
      id: "eng-mid-8",
      skill: "Word choice & tone",
      question: "In a formal report, which phrase should replace 'a bunch of problems'?",
      choices: ["Loads of problems", "Numerous problems", "Tons of problems", "Problems galore"],
      answer: 1,
      explanation: "'Numerous' is the formal way to say 'a bunch of'.",
    },
  ];
}

function englishSenior(): DiagnosticItem[] {
  return [
    {
      id: "eng-sen-1",
      skill: "Vocabulary",
      question: "Her arguments were cogent, so few people disagreed. Cogent means:",
      choices: ["Confusing", "Convincing", "Long", "Careless"],
      answer: 1,
      explanation: "A cogent argument is clear and convincing — which is why few disagreed.",
    },
    {
      id: "eng-sen-2",
      skill: "Figurative language",
      question: "'All the world's a stage' is an example of:",
      choices: ["Simile", "Metaphor", "Onomatopoeia", "Understatement"],
      answer: 1,
      explanation: "It directly calls the world a stage, without using like or as: a metaphor.",
    },
    {
      id: "eng-sen-3",
      skill: "Grammar",
      question: "Which sentence contains a subordinate (dependent) clause?",
      choices: [
        "The game continued.",
        "It rained; the game continued.",
        "Although it rained, the game continued.",
        "The rain continued the game.",
      ],
      answer: 2,
      explanation: "'Although it rained' cannot stand alone — it is a dependent clause attached to the main clause.",
    },
    {
      id: "eng-sen-4",
      skill: "Tone",
      question: "Which phrase would give a passage a nostalgic tone?",
      choices: [
        "Data was collected from 12 schools.",
        "Back when we were young, summers felt endless.",
        "The bus arrives at noon sharp.",
        "This policy will be enforced immediately.",
      ],
      answer: 1,
      explanation: "Nostalgia is a fond longing for the past — 'back when we were young' sets that mood.",
    },
    {
      id: "eng-sen-5",
      skill: "Theme & inference",
      question: "A story ends with the main character giving away her prize. The theme is most likely:",
      choices: [
        "Winning is everything",
        "Generosity matters more than winning",
        "Prizes are expensive",
        "Never enter contests",
      ],
      answer: 1,
      explanation: "Choosing to give the prize away points to the value of generosity.",
    },
    {
      id: "eng-sen-6",
      skill: "Writing structure",
      question: "Which is the strongest thesis for an essay?",
      choices: [
        "Volunteering is a thing students can do.",
        "In this essay I will discuss volunteering.",
        "Mandatory volunteering teaches students responsibility and empathy.",
        "Volunteering? Maybe good, maybe not.",
      ],
      answer: 2,
      explanation: "A thesis takes a clear position and previews the supporting reasons.",
    },
    {
      id: "eng-sen-7",
      skill: "Text evidence",
      question: "Which quote best supports the claim that the narrator regrets a decision?",
      choices: [
        "'I looked forward to it all week.'",
        "'If only I had listened, things might have been different.'",
        "'The door creaked open slowly.'",
        "'She handed me the letter.'",
      ],
      answer: 1,
      explanation: "'If only' expresses regret about the past.",
    },
    {
      id: "eng-sen-8",
      skill: "Punctuation",
      question: "Which sentence uses a semicolon correctly?",
      choices: [
        "The plan failed; so we started over.",
        "The plan failed; we started over.",
        "The plan; failed we started over.",
        "The plan failed; and starting over.",
      ],
      answer: 1,
      explanation: "A semicolon joins two complete sentences that are closely related.",
    },
  ];
}

export const DIAGNOSTIC_BANKS: Record<
  DiagnosticSubject,
  Record<string, DiagnosticItem[]>
> = {
  math: {
    primary: mathPrimary(),
    elementary: mathElementary(),
    middle: mathMiddle(),
    senior: mathSenior(),
  },
  english: {
    primary: englishPrimary(),
    elementary: englishElementary(),
    middle: englishMiddle(),
    senior: englishSenior(),
  },
};

export function getDiagnosticItems(
  subject: DiagnosticSubject,
  gradeBand: string,
): DiagnosticItem[] {
  return DIAGNOSTIC_BANKS[subject][gradeBand] ?? [];
}
