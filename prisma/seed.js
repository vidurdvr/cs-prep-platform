const { PrismaClient } = require('@prisma/client');

// Explicitly set env var for the process since we are not using dotenv
process.env.DATABASE_URL = "file:./dev.db";

const prisma = new PrismaClient();

const questions = [
    // DSA - Basics
    {
        text: "What is the time complexity of binary search on a sorted array?",
        options: JSON.stringify(["O(n)", "O(log n)", "O(n log n)", "O(1)"]),
        correctOptionIndex: 1,
        explanation: "Binary search divides the search space in half at each step, resulting in logarithmic time complexity O(log n).",
        subject: "DSA",
        topic: "Algorithms",
        difficulty: "Basics",
        type: "Reasoning"
    },
    {
        text: "Which data structure is LIFO?",
        options: JSON.stringify(["Queue", "Stack", "Linked List", "Tree"]),
        correctOptionIndex: 1,
        explanation: "A Stack follows the Last In First Out (LIFO) principle.",
        subject: "DSA",
        topic: "Data Structures",
        difficulty: "Basics",
        type: "Reasoning"
    },
    // DSA - Intermediate
    {
        text: "In a min-heap, the root element is always?",
        options: JSON.stringify(["The largest element", "The smallest element", "The median element", "Random"]),
        correctOptionIndex: 1,
        explanation: "In a min-heap, the parent node is always smaller than or equal to its children, meaning the root is the minimum element.",
        subject: "DSA",
        language: "General",
        topic: "Heaps",
        difficulty: "Intermediate",
        type: "Thinking"
    },
    // DBMS
    {
        text: "What does ACID stand for in DBMS?",
        options: JSON.stringify([
            "Atomicity, Consistency, Isolation, Durability",
            "Accuracy, Consistency, Isolation, Durability",
            "Atomicity, Concurrency, Isolation, Durability",
            "Atomicity, Consistency, Integrity, Durability"
        ]),
        correctOptionIndex: 0,
        explanation: "ACID stands for Atomicity, Consistency, Isolation, and Durability, which are properties of database transactions.",
        subject: "DBMS",
        language: "General",
        topic: "Transactions",
        difficulty: "Basics",
        type: "Reasoning"
    },
    // OS
    {
        text: "Which of the following is NOT a process state?",
        options: JSON.stringify(["Running", "Ready", "Blocked", "Finished"]),
        correctOptionIndex: 3,
        explanation: "The standard process states are New, Ready, Running, Blocked, and Terminated. 'Finished' is not a standard technical term, usually 'Terminated'.",
        subject: "OS",
        language: "General",
        topic: "Process Management",
        difficulty: "Intermediate",
        type: "Reasoning"
    },
    // Networks
    {
        text: "Which layer of the OSI model does IP operate at?",
        options: JSON.stringify(["Data Link", "Network", "Transport", "Application"]),
        correctOptionIndex: 1,
        explanation: "IP (Internet Protocol) operates at the Network Layer (Layer 3) of the OSI model.",
        subject: "Networks",
        language: "General",
        topic: "OSI Model",
        difficulty: "Basics",
        type: "Reasoning"
    },
    // OOP
    {
        text: "Polymorphism primarily allows:",
        options: JSON.stringify([
            "Hiding implementation details",
            "Multiple classes to be treated as instances of the same general class",
            "Creating new classes from existing ones",
            "Restricting access to class members"
        ]),
        correctOptionIndex: 1,
        explanation: "Polymorphism allows objects of different classes to be treated as objects of a common superclass.",
        subject: "OOP",
        language: "General",
        topic: "Concepts",
        difficulty: "Intermediate",
        type: "Thinking"
    },
    // Python Questions
    {
        text: "What is the output of print(2 ** 3 ** 2) in Python?",
        options: JSON.stringify(["64", "512", "Error", "12"]),
        correctOptionIndex: 1,
        explanation: "The exponentiation operator ** is right-associative. So, 3**2 is 9, and 2**9 is 512.",
        subject: "DSA", // Keeping subject for backward compatibility, or could be 'Core'
        language: "Python",
        topic: "Basics",
        difficulty: "Basics",
        type: "Thinking"
    },
    {
        text: "Which of these is NOT a mutable data type in Python?",
        options: JSON.stringify(["List", "Dictionary", "Tuple", "Set"]),
        correctOptionIndex: 2,
        explanation: "Tuples are immutable in Python.",
        subject: "DSA",
        language: "Python",
        topic: "Data Structures",
        difficulty: "Basics",
        type: "Reasoning"
    },
    // Java Questions
    {
        text: "Which keyword is used to prevent method overriding in Java?",
        options: JSON.stringify(["static", "final", "const", "abstract"]),
        correctOptionIndex: 1,
        explanation: "The 'final' keyword prevents a method from being overridden in a subclass.",
        subject: "OOP",
        language: "Java",
        topic: "Keywords",
        difficulty: "Intermediate",
        type: "Reasoning"
    },
    // C++ Questions
    {
        text: "Which operator is used to access members of a structure through a pointer in C++?",
        options: JSON.stringify([".", "->", "&", "*"]),
        correctOptionIndex: 1,
        explanation: "The arrow operator '->' is used to access members of a struct or class using a pointer.",
        subject: "DSA",
        language: "C++",
        topic: "Pointers",
        difficulty: "Basics",
        type: "Reasoning"
    },
    // JavaScript Questions
    {
        text: "What is the result of '2' + 2 in JavaScript?",
        options: JSON.stringify(["4", "22", "NaN", "Error"]),
        correctOptionIndex: 1,
        explanation: "Since one operand is a string, JavaScript performs string concatenation, resulting in '22'.",
        subject: "Web",
        language: "JavaScript",
        topic: "Basics",
        difficulty: "Basics",
        type: "Reasoning"
    }
];

async function main() {
    console.log('Start seeding ...');

    for (const q of questions) {
        const question = await prisma.question.create({
            data: q,
        });
        console.log(`Created question with id: ${question.id}`);
    }
    console.log('Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
