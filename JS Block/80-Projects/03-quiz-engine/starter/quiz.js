// Step 1: an error class of your own.
export class QuizError extends Error {}

// Step 2: the quiz. Keep the questions, the position and the score private.
export class Quiz {
    constructor(questions, { shuffle = false } = {}) {
        // check and copy the questions
    }

    // The current question without its answer, or null at the end.
    get current() {
        return null;
    }

    get finished() {
        return true;
    }

    get result() {
        return { correct: 0, total: 0, percent: 0 };
    }

    // Returns { correct, solution } and moves to the next question.
    answer(index) {
    }
}
