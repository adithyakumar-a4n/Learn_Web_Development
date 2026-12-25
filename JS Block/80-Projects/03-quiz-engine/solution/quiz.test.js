import test from "node:test";
import assert from "node:assert/strict";
import { Quiz, QuizError } from "./quiz.js";

const questions = [
    { text: "2 + 2?", options: ["3", "4"], answer: 1 },
    { text: "3 * 3?", options: ["9", "6"], answer: 0 }
];

test("starts with the first question and hides the answer", () => {
    const quiz = new Quiz(questions);
    assert.deepEqual(quiz.current, { number: 1, total: 2, text: "2 + 2?", options: ["3", "4"] });
    assert.equal(quiz.finished, false);
});

test("counts correct answers and moves on", () => {
    const quiz = new Quiz(questions);
    assert.deepEqual(quiz.answer(1), { correct: true, solution: "4" });
    assert.equal(quiz.current.number, 2);
    assert.deepEqual(quiz.answer(1), { correct: false, solution: "9" });
    assert.equal(quiz.finished, true);
    assert.equal(quiz.current, null);
    assert.deepEqual(quiz.result, { correct: 1, total: 2, percent: 50 });
});

test("refuses an option that does not exist, and stays at the question", () => {
    const quiz = new Quiz(questions);
    assert.throws(() => quiz.answer(7), QuizError);
    assert.throws(() => quiz.answer("1"), QuizError);
    assert.equal(quiz.current.number, 1);
});

test("refuses answers after the end", () => {
    const quiz = new Quiz(questions);
    quiz.answer(1);
    quiz.answer(0);
    assert.throws(() => quiz.answer(0), QuizError);
});

test("refuses broken questions", () => {
    assert.throws(() => new Quiz([]), QuizError);
    assert.throws(() => new Quiz([{ text: "?", options: ["a", "b"], answer: 2 }]), QuizError);
});

test("changes from outside do not reach the quiz", () => {
    const own = structuredClone(questions);
    const quiz = new Quiz(own);
    own[0].answer = 0;
    quiz.current.options.push("5");
    assert.equal(quiz.current.options.length, 2);
    assert.equal(quiz.answer(1).correct, true);
});

test("shuffle keeps every question", () => {
    const quiz = new Quiz(questions, { shuffle: true });
    const seen = [quiz.current.text];
    quiz.answer(0);
    seen.push(quiz.current.text);
    assert.deepEqual(seen.sort(), ["2 + 2?", "3 * 3?"]);
});
