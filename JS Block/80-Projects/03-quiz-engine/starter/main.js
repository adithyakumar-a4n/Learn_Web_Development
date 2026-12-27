import questions from "./questions.json" with { type: "json" };
import { Quiz } from "./quiz.js";

const quiz = new Quiz(questions);
const myAnswers = [1, 1, 2];

for (const choice of myAnswers) {
    const { number, total, text, options } = quiz.current;
    console.log(`\n${number}/${total} ${text}`);
    options.forEach((option, index) => console.log(`  ${index}: ${option}`));

    const { correct, solution } = quiz.answer(choice);
    console.log(correct ? "Correct!" : `No. The answer is: ${solution}`);
}

const { correct, total, percent } = quiz.result;
console.log(`\nYou have ${correct} of ${total} (${percent}%).`);
