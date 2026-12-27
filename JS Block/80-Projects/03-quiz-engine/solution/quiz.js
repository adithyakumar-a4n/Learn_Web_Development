export class QuizError extends Error {
    name = "QuizError";
}

function checkQuestion({ text, options, answer }) {
    if (typeof text !== "string" || !Array.isArray(options) || options.length < 2) {
        throw new QuizError("A question needs a text and at least two options");
    }
    if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) {
        throw new QuizError(`The answer to "${text}" is not one of the options`);
    }
}

// Fisher and Yates: every order is equally likely.
function shuffleList(list) {
    for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
    }
}

export class Quiz {
    #questions;
    #position = 0;
    #correct = 0;

    constructor(questions, { shuffle = false } = {}) {
        if (!Array.isArray(questions) || questions.length === 0) {
            throw new QuizError("A quiz needs at least one question");
        }
        questions.forEach(checkQuestion);
        this.#questions = structuredClone(questions);
        if (shuffle) shuffleList(this.#questions);
    }

    get finished() {
        return this.#position === this.#questions.length;
    }

    get current() {
        if (this.finished) return null;
        const { text, options } = this.#questions[this.#position];
        return { number: this.#position + 1, total: this.#questions.length, text, options: [...options] };
    }

    get result() {
        const total = this.#questions.length;
        return { correct: this.#correct, total, percent: Math.round(this.#correct / total * 100) };
    }

    answer(index) {
        if (this.finished) throw new QuizError("The quiz is finished");

        const { options, answer } = this.#questions[this.#position];
        if (!Number.isInteger(index) || index < 0 || index >= options.length) {
            throw new QuizError(`There is no option ${index}`);
        }

        const correct = index === answer;
        if (correct) this.#correct++;
        this.#position++;
        return { correct, solution: options[answer] };
    }
}
