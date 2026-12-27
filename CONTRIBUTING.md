# Contributing

Thank you for helping. Small fixes, such as a typo or a broken link, are as welcome as new examples.

## Report a problem

Open an issue. Say which page it is on, what is wrong and what you expected.

## Suggest a change

1. Fork the repository.
2. Create a branch from `main`. Give it a short name that describes the change, such as `fix-broken-link`.
3. Make one change at a time.
4. Click the links on the pages you changed to make sure they work.
5. Check changed pages with the [W3C HTML checker](https://validator.w3.org/#validate_by_upload).
6. Open a pull request into `main` that explains the change.

## Style

- Write for someone seeing the topic for the first time. Use short sentences and explain new terms.
- In the web course, answer What? Why? and How? in every lesson. The text of an interactive picture belongs in the HTML, so that it can be read without JavaScript. Requests are green and responses are orange. The 3D models come from `Web Block/model.js`, and `Web Block/assets/pictures/make.html` draws the still pictures.
- In the HTML course, keep examples in plain HTML. Use CSS or JavaScript only when the example cannot work without it, and mark it as optional.
- Give every image alt text and every form control a label.
- Use lowercase tags, double quotes and `<br>` rather than `<br />`.
- In the CSS course, give each example one HTML file and one CSS file with the same name.
- In the JavaScript course, give each example one HTML file and one JavaScript file with the same name. Use `const` by default, double quotes, semicolons and four spaces.
- When you change an example inside a JavaScript lesson, run it and update the output shown below it. Change the matching file in `examples` too.
- Name files in lowercase with hyphens, such as `03-nested-lists.html`.
- In the CSS and JavaScript courses, put details that beginners can skip in the "In depth" section at the end of the lesson.
- When you add a topic to a lesson, add it to the tables in that course's `revise.html`. The search reads those tables.
- Say when a CSS or JavaScript feature does not work in every major browser.
- When you add or rename a lesson, update the links in the lessons before and after it, the "Jump to a lesson" menus, the course's home page and the README lists.
- When you add a page, copy the two icon links from the `<head>` of a page in the same folder level.
- Add only media that you made or that has an open licence. State the source in your pull request.
