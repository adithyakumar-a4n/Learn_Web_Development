# 32. Reliable Requests

Handle slow networks, repeated requests and answers in the wrong order.

**Level:** Browser, Advanced

**Read the lesson:** open [index.html](index.html) in your browser.

## What you will learn

- Cancel a request, or give it a time limit.
- Wait until the visitor has finished typing.
- Ignore answers that are too old.
- Try again in a sensible way.
- Understand CORS errors.

## Examples

Each example is an HTML file and a JavaScript file. Open the HTML file in your browser, change the JavaScript, save and refresh.

1. Cancel while waiting: [HTML](examples/01-abort.html), [JavaScript](examples/01-abort.js)
2. Search after a pause: [HTML](examples/02-debounce.html), [JavaScript](examples/02-debounce.js)
3. The slow answer wins: [HTML](examples/03-race.html), [JavaScript](examples/03-race.js)
4. Only the newest answer counts: [HTML](examples/04-latest.html), [JavaScript](examples/04-latest.js)
5. Three attempts: [HTML](examples/05-retry.html), [JavaScript](examples/05-retry.js)
6. Two at a time: [HTML](examples/06-limit.html), [JavaScript](examples/06-limit.js)

---

[← HTTP and Fetch](../31-HTTP-and-Fetch/README.md) · [All lessons](../README.md#lessons) · [URLs and History →](../33-URLs-and-History/README.md)
