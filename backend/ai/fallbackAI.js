/**
 * Local Fallback AI - activates when Gemini API is unavailable
 * Handles: chat, quiz generation, and flashcard generation
 */

// Study knowledge base for common topics
const knowledgeBase = {
  javascript: {
    facts: [
      "JavaScript is a high-level, interpreted programming language primarily used for web development.",
      "JavaScript supports object-oriented, functional, and event-driven programming paradigms.",
      "Variables in JavaScript can be declared with var, let, or const.",
      "JavaScript uses prototypal inheritance rather than classical inheritance.",
      "Promises and async/await are used for handling asynchronous operations in JavaScript.",
      "The DOM (Document Object Model) is a programming interface that JavaScript uses to manipulate HTML.",
      "Arrow functions in JavaScript have a shorter syntax and do not bind their own 'this'.",
      "JavaScript event loop allows non-blocking code execution through callbacks and the task queue."
    ],
    quiz: [
      { question: "What keyword is used to declare a constant in JavaScript?", options: ["var", "let", "const", "static"], answer: "const" },
      { question: "Which method is used to add an element to the end of an array?", options: ["push()", "pop()", "shift()", "unshift()"], answer: "push()" },
      { question: "What does 'DOM' stand for?", options: ["Document Object Model", "Data Object Method", "Document Oriented Module", "Dynamic Object Model"], answer: "Document Object Model" },
      { question: "Which of these is NOT a JavaScript data type?", options: ["String", "Boolean", "Integer", "Undefined"], answer: "Integer" },
      { question: "What is the output of typeof null in JavaScript?", options: ["null", "object", "undefined", "string"], answer: "object" }
    ],
    flashcards: [
      { question: "What is a closure in JavaScript?", answer: "A closure is a function that has access to variables from its outer scope even after the outer function has returned." },
      { question: "What is the difference between == and === in JavaScript?", answer: "== checks value equality with type coercion, while === checks both value and type equality (strict equality)." },
      { question: "What is hoisting in JavaScript?", answer: "Hoisting is JavaScript's behavior of moving variable and function declarations to the top of their scope before code execution." },
      { question: "What is a Promise?", answer: "A Promise is an object representing the eventual completion or failure of an asynchronous operation." },
      { question: "What is the event loop?", answer: "The event loop is a mechanism that allows JavaScript to perform non-blocking operations by offloading operations to the system kernel." }
    ]
  },
  python: {
    facts: [
      "Python is a high-level, interpreted, general-purpose programming language.",
      "Python uses indentation to define code blocks instead of curly braces.",
      "Python supports multiple programming paradigms including procedural, object-oriented, and functional.",
      "Python's standard library is very extensive, covering many tasks.",
      "List comprehensions provide a concise way to create lists in Python.",
      "Python uses duck typing — an object's suitability is determined by its methods, not its class.",
      "Python's GIL (Global Interpreter Lock) prevents multiple threads from executing Python bytecode simultaneously.",
      "Generators in Python allow lazy evaluation of sequences."
    ],
    quiz: [
      { question: "Which keyword is used to define a function in Python?", options: ["function", "def", "fun", "define"], answer: "def" },
      { question: "What data type is used to store key-value pairs in Python?", options: ["List", "Tuple", "Set", "Dictionary"], answer: "Dictionary" },
      { question: "How do you start a comment in Python?", options: ["//", "/*", "#", "--"], answer: "#" },
      { question: "Which method is used to add an item to a Python list?", options: ["add()", "insert()", "append()", "push()"], answer: "append()" },
      { question: "What is the output of len('hello')?", options: ["4", "5", "6", "Error"], answer: "5" }
    ],
    flashcards: [
      { question: "What is a list comprehension in Python?", answer: "A list comprehension is a concise way to create lists using the syntax: [expression for item in iterable if condition]." },
      { question: "What is the difference between a list and a tuple?", answer: "Lists are mutable (can be changed) while tuples are immutable (cannot be changed after creation)." },
      { question: "What does *args mean in Python?", answer: "*args allows a function to accept any number of positional arguments, stored as a tuple." },
      { question: "What is a lambda function?", answer: "A lambda function is an anonymous, single-expression function defined with the 'lambda' keyword." },
      { question: "What does PEP 8 mean?", answer: "PEP 8 is the Style Guide for Python Code, providing coding conventions such as naming, indentation, and spacing." }
    ]
  },
  math: {
    facts: [
      "Mathematics is the study of numbers, quantities, shapes, and patterns.",
      "Calculus was independently developed by Newton and Leibniz in the 17th century.",
      "A prime number is a number greater than 1 that has no positive divisors other than 1 and itself.",
      "The Pythagorean theorem states that a² + b² = c² for right-angled triangles.",
      "Pi (π) is approximately 3.14159 and represents the ratio of a circle's circumference to its diameter.",
      "Algebra deals with mathematical symbols and the rules for manipulating those symbols.",
      "Statistics is the branch of mathematics dealing with the collection, analysis, and interpretation of data."
    ],
    quiz: [
      { question: "What is the value of π (pi) approximately?", options: ["3.14159", "2.71828", "1.61803", "1.41421"], answer: "3.14159" },
      { question: "What is 7 × 8?", options: ["54", "56", "58", "64"], answer: "56" },
      { question: "What is the square root of 144?", options: ["11", "12", "13", "14"], answer: "12" },
      { question: "What is a prime number?", options: ["Divisible by 2", "Has exactly 2 factors", "Always odd", "Less than 10"], answer: "Has exactly 2 factors" },
      { question: "What is 15% of 200?", options: ["25", "30", "35", "40"], answer: "30" }
    ],
    flashcards: [
      { question: "What is the Pythagorean theorem?", answer: "In a right triangle: a² + b² = c², where c is the hypotenuse (longest side)." },
      { question: "What is a derivative in calculus?", answer: "A derivative measures the rate of change of a function with respect to a variable. It represents the slope of the tangent line." },
      { question: "What is the difference between mean and median?", answer: "Mean is the average (sum divided by count). Median is the middle value when data is sorted." },
      { question: "What is a quadratic equation?", answer: "An equation of the form ax² + bx + c = 0, solved using the quadratic formula: x = (-b ± √(b²-4ac)) / 2a." },
      { question: "What is a logarithm?", answer: "A logarithm is the inverse of exponentiation. log_b(x) = y means b^y = x." }
    ]
  },
  general: {
    facts: [
      "Learning is most effective when you space out study sessions over time (spaced repetition).",
      "The Feynman Technique involves explaining concepts in simple terms to identify gaps in understanding.",
      "Active recall — testing yourself — is more effective than passive re-reading.",
      "Sleep is crucial for memory consolidation; studying before sleep can improve retention.",
      "Breaking large topics into smaller chunks (chunking) improves comprehension.",
      "Teaching a topic to someone else is one of the best ways to master it.",
      "Regular exercise has been shown to improve cognitive function and memory."
    ]
  }
};

// Match topic to knowledge base
const matchTopic = (topic) => {
  const t = topic.toLowerCase();
  if (t.includes('javascript') || t.includes('js') || t.includes('react') || t.includes('node')) return 'javascript';
  if (t.includes('python') || t.includes('django') || t.includes('flask')) return 'python';
  if (t.includes('math') || t.includes('calculus') || t.includes('algebra') || t.includes('geometry') || t.includes('statistics')) return 'math';
  return 'general';
};

// Generate dynamic quiz questions for any topic
const generateDynamicQuiz = (topic, numQuestions) => {
  const topicKey = matchTopic(topic);
  let questions = knowledgeBase[topicKey]?.quiz || [];

  // If not enough questions, create generic ones
  if (questions.length < numQuestions) {
    const genericQuestions = [
      {
        question: `What is the primary focus of ${topic}?`,
        options: [`Understanding core concepts of ${topic}`, `Avoiding ${topic} entirely`, `Only memorizing facts`, `None of the above`],
        answer: `Understanding core concepts of ${topic}`
      },
      {
        question: `Which approach is best for studying ${topic}?`,
        options: ["Active practice and recall", "Only reading", "Memorizing without understanding", "Skipping difficult parts"],
        answer: "Active practice and recall"
      },
      {
        question: `How often should you review ${topic} material?`,
        options: ["Once before exam", "Never", "Regularly using spaced repetition", "Only when stuck"],
        answer: "Regularly using spaced repetition"
      },
      {
        question: `What is the best way to test your knowledge of ${topic}?`,
        options: ["Self-testing with practice problems", "Only reading the textbook", "Copying notes", "Watching videos passively"],
        answer: "Self-testing with practice problems"
      },
      {
        question: `Which learning technique helps most with ${topic}?`,
        options: ["The Feynman Technique (explain simply)", "Highlighting everything", "Studying in one long session", "Skipping hard parts"],
        answer: "The Feynman Technique (explain simply)"
      }
    ];
    questions = [...questions, ...genericQuestions];
  }

  // Shuffle and slice to requested count
  return questions.sort(() => Math.random() - 0.5).slice(0, numQuestions);
};

// Generate flashcards for any topic
const generateDynamicFlashcards = (topic, numCards) => {
  const topicKey = matchTopic(topic);
  let cards = knowledgeBase[topicKey]?.flashcards || [];

  // Supplement with study-skills flashcards
  const studyCards = [
    { question: `What is the most effective way to learn ${topic}?`, answer: "Active recall and spaced repetition. Test yourself regularly rather than just re-reading." },
    { question: `How should you break down ${topic} when studying?`, answer: "Use chunking: break the topic into smaller, digestible concepts and master each one before moving on." },
    { question: `Why is it important to teach ${topic} to others?`, answer: "Teaching forces you to organize your knowledge clearly and reveals gaps in your understanding (Feynman Technique)." },
    { question: `What study environment works best for ${topic}?`, answer: "A quiet, distraction-free environment with regular breaks every 25-30 minutes (Pomodoro Technique)." },
    { question: `How do you stay motivated while studying ${topic}?`, answer: "Set small, achievable goals, track your progress, reward yourself, and connect the topic to your real-life interests." }
  ];

  if (cards.length < numCards) {
    cards = [...cards, ...studyCards];
  }

  return cards.sort(() => Math.random() - 0.5).slice(0, numCards);
};

// Chat response generator
const generateChatResponse = (message) => {
  const m = message.toLowerCase();

  // Greetings
  if (m.match(/^(hi|hello|hey|howdy|sup)/)) {
    return "Hello! 👋 I'm your AI Study Assistant. I'm currently running in offline mode, but I can still help you with study tips, explain concepts, and generate quizzes and flashcards. What would you like to study today?";
  }

  // Quiz or test help
  if (m.includes('quiz') || m.includes('test') || m.includes('exam')) {
    return "📝 **For quiz preparation:**\n\n1. **Active Recall** — Test yourself without looking at notes\n2. **Spaced Repetition** — Review material at increasing intervals\n3. **Past Papers** — Practice with previous exam questions\n4. **Explain concepts out loud** — Use the Feynman Technique\n5. **Sleep well before exams** — Sleep consolidates memory\n\nWould you like to jump to the Quiz page to practice? I can generate topic-based questions there!";
  }

  // Coding help
  if (m.includes('code') || m.includes('programming') || m.includes('bug') || m.includes('error') || m.includes('function')) {
    return "💻 **Coding Tips:**\n\n1. **Read the error message carefully** — it tells you exactly what's wrong\n2. **Use console.log/print** to inspect variable values\n3. **Break the problem down** into smaller steps\n4. **Check syntax** — missing brackets, semicolons, or indentation\n5. **Search the error message** on Stack Overflow or MDN\n\nWhat specific programming problem are you facing? (Note: for full AI code debugging, make sure your Gemini API quota is available.)";
  }

  // Flashcards
  if (m.includes('flashcard') || m.includes('revision') || m.includes('revise')) {
    return "🃏 **Flashcard Study Tips:**\n\n1. Create flashcards with **one concept per card**\n2. Use **questions on front**, concise answers on back\n3. Review daily using the **Leitner System** (spaced repetition)\n4. Include **examples** where possible\n\nGo to the Flashcards page to generate AI-powered flashcard decks for any topic!";
  }

  // Study tips
  if (m.includes('study') || m.includes('learn') || m.includes('focus') || m.includes('concentrate') || m.includes('remember') || m.includes('memorize')) {
    return "📚 **Effective Study Strategies:**\n\n1. **Pomodoro Technique** — Study 25 min, break 5 min\n2. **Spaced Repetition** — Review at increasing intervals (1 day, 3 days, 1 week)\n3. **Active Recall** — Cover notes and test yourself\n4. **Mind Mapping** — Connect ideas visually\n5. **Feynman Technique** — Explain concepts in simple language\n6. **Eliminate distractions** — Phone away, quiet environment\n7. **Sleep 7-9 hours** — Memory consolidates during sleep\n\nWhich subject are you studying right now?";
  }

  // Math
  if (m.includes('math') || m.includes('calculus') || m.includes('algebra') || m.includes('equation')) {
    return "📐 **Math Study Tips:**\n\n1. **Practice every day** — Math is a skill, not just knowledge\n2. **Understand, don't memorize** — Focus on WHY formulas work\n3. **Show all steps** — Don't skip intermediate work\n4. **Learn from mistakes** — Analyze every wrong answer\n5. **Khan Academy** and **3Blue1Brown** have excellent free resources\n\nFor specific math topics, try generating a quiz or flashcards from the menu!";
  }

  // Motivation
  if (m.includes('motivat') || m.includes('tired') || m.includes('stress') || m.includes('give up') || m.includes('hard') || m.includes('difficult')) {
    const quotes = [
      "💪 \"Success is the sum of small efforts, repeated day in and day out.\" — Keep going, every session counts!",
      "🌟 \"Don't watch the clock; do what it does. Keep going.\" — You're closer than you think!",
      "🎯 \"The expert in anything was once a beginner.\" — Every master started exactly where you are now.",
      "🚀 \"It always seems impossible until it's done.\" — Break it into small steps and start today!"
    ];
    return quotes[Math.floor(Math.random() * quotes.length)] + "\n\n**Practical tip:** Take a 10-minute break, drink some water, then come back to it. Your brain needs rest to absorb information. You've got this! 🙌";
  }

  // Science / biology / chemistry / physics
  if (m.includes('science') || m.includes('biology') || m.includes('chemistry') || m.includes('physics')) {
    return "🔬 **Science Study Tips:**\n\n1. **Understand concepts first**, then memorize details\n2. **Draw diagrams** — visual representations aid memory\n3. **Connect concepts** — relate new ideas to what you already know\n4. **Do practice problems** — especially for Physics and Chemistry\n5. **Use mnemonics** for memorizing elements, formulas, etc.\n\nTry generating a flashcard deck or quiz for your specific science topic from the menu!";
  }

  // Fallback
  const facts = knowledgeBase.general.facts;
  const randomFact = facts[Math.floor(Math.random() * facts.length)];
  return `🤖 I'm currently running in **offline mode** (Gemini API quota exceeded). Here's a helpful study tip:\n\n💡 *${randomFact}*\n\nI can still help with:\n- **Study strategies** and tips\n- **Quiz generation** (offline mode)\n- **Flashcard creation** (offline mode)\n- **Motivation** and advice\n\nFor full AI responses with your specific questions, please check your Gemini API quota at https://ai.dev/rate-limit or try again tomorrow when the quota resets.`;
};

module.exports = {
  generateDynamicQuiz,
  generateDynamicFlashcards,
  generateChatResponse,
  matchTopic
};
