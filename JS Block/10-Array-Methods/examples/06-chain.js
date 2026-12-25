const subjects = [
    { name: "Physics", marks: 82 },
    { name: "History", marks: 31 },
    { name: "Maths", marks: 91 },
];

const passed = subjects
    .filter((subject) => subject.marks >= 35)
    .toSorted((a, b) => b.marks - a.marks)
    .map((subject) => subject.name)
    .join(", ");

console.log(passed);
