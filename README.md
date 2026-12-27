# Learn Web Development

Four free courses that take you from your first web page to complete websites, apps and servers. They are for complete beginners and for anyone revising.

**[Open the live site](https://adithyakumar-a4n.github.io/Learn_Web_Development/)**

![The home pages of the four courses. The web course shows a 3D model of the internet. The HTML, CSS and JavaScript courses are orange, blue and yellow, and each has a heading that you can edit.](assets/home-pages.webp)

| Course | What you learn | Content | Start |
|---|---|---|---|
| **Web** | How the web works: networks, addresses, servers, HTTPS and browsers. No code | 9 lessons, 1 walkthrough | [How the Web Works](Web%20Block/README.md) |
| **HTML** | The structure of a page: text, links, images, tables and forms | 16 lessons, 14 projects, 6 challenges | [Getting Started with HTML](HTML%20Block/00-Getting-Started/README.md) |
| **CSS** | How a page looks: colour, type, layout and animation | 30 lessons, 8 projects | [Getting Started with CSS](CSS%20Block/00-Getting-Started/README.md) |
| **JavaScript** | How a page responds: programs, browser features and servers | 80 lessons, 18 projects | [Getting Started with JavaScript](JS%20Block/00-Getting-Started/README.md) |

**Contents:** [Start here](#start-here) | [What you need](#what-you-need) | [Which path is for me?](#which-path-is-for-me) | [How the courses work](#how-the-courses-work) | [Lessons](#lessons) | [Projects](#projects) | [Quick revision](#for-quick-revision) | [Folders](#what-is-in-this-repository) | [Questions](#questions) | [Contributing](#contributing) | [License](#license)

## Start here

1. Download this repository: choose **Code → Download ZIP** and unzip it, or run:

   ```
   git clone https://github.com/adithyakumar-a4n/Learn_Web_Development.git
   ```

2. Open `index.html` in your browser and choose a course.
3. Begin with lesson 0 and follow the lessons in order. New to everything? Take the short web course first, or start with HTML and come back to it.

GitHub shows HTML files as code. Open them in a browser to read the lessons.

## What you need

| For | You need |
|---|---|
| The web course | A browser |
| HTML and CSS | A browser and a text editor |
| JavaScript, lessons 0 to 18 | The same |
| JavaScript from lesson 19 | [Node.js](https://nodejs.org/) 24 or newer |
| Some server lessons and the shop project | [PostgreSQL](https://www.postgresql.org/) |

You do not need an account, and the courses cost nothing.

From JavaScript lesson 19, some pages do not work with a double-click. Start the small server of the course, then open `http://localhost:3000`:

```
cd "JS Block"
node serve.js
```

## Which path is for me?

| You want to | Take |
|---|---|
| Understand what happens behind a web page | Web |
| Learn everything from zero | Web, HTML, then CSS, then JavaScript |
| Build websites that look good | HTML, then CSS |
| Build interactive pages | HTML, the CSS lessons for beginners, then JavaScript lessons 0 to 45 |
| Build servers and APIs | HTML lessons 0 to 9, then JavaScript lessons 0 to 23, 31 and 56 to 79 |
| Prepare for an exam or an interview | The [revision pages](#for-quick-revision) and the "In depth" sections in Web, CSS and JavaScript |

## How the courses work

- **Every lesson** has clear notes and small examples. Almost all of them also have common mistakes, practice and a quiz with answers.
- **Try it on the page:** each home page has a playground. In the JavaScript course, you can change and run the code inside the lessons.
- **Pictures that you control:** the web course explains each step with 3D models.
- **Real files:** almost every lesson of the other courses has an `examples` folder with small files to change in your editor.
- **Your progress:** mark lessons as done on the home page of a course. It shows your next lesson. Your progress stays in your browser and is not sent anywhere.
- **For revising:** each course has a cheat sheet, a glossary and a page with a search and test questions.

## Lessons

Open a course to see its lessons. The last entry of the HTML, CSS and JavaScript courses contains the projects.

### Web course

<details>
<summary>Lessons 0 to 8</summary>

| | Lesson | Level | What it covers |
|---|---|---|---|
| 0 | [The Internet and the Web](Web%20Block/00-The-Internet-and-the-Web/README.md) | Beginner | See what each of them is, and why they are not the same. |
| 1 | [How Data Travels](Web%20Block/01-How-Data-Travels/README.md) | Beginner | Follow a photo through cables and routers, in small numbered pieces. |
| 2 | [Addresses and DNS](Web%20Block/02-Addresses-and-DNS/README.md) | Beginner | Read any web address, and see how a name leads to the right computer. |
| 3 | [Clients and Servers](Web%20Block/03-Clients-and-Servers/README.md) | Beginner | Learn who asks, who answers, and where the work happens. |
| 4 | [Request and Response](Web%20Block/04-Request-and-Response/README.md) | Beginner | See what a browser asks, what a server answers, and how to read both messages. |
| 5 | [HTTPS and Safety](Web%20Block/05-HTTPS-and-Safety/README.md) | Beginner | Find out what strangers can read, how encryption stops them, and what it cannot do. |
| 6 | [Cookies and Caching](Web%20Block/06-Cookies-and-Caching/README.md) | Intermediate | See how a site remembers you, and why the second visit is faster. |
| 7 | [How a Browser Shows a Page](Web%20Block/07-How-a-Browser-Shows-a-Page/README.md) | Intermediate | Watch text turn into a tree, then into boxes, then into pixels. |
| 8 | [Putting a Site Online](Web%20Block/08-Putting-a-Site-Online/README.md) | Beginner | Bring your own page to the internet, and put the whole journey together. |

</details>

### HTML course

<details>
<summary>Lessons 0 to 16</summary>

| | Lesson | Level | What it covers |
|---|---|---|---|
| 0 | [Getting Started](HTML%20Block/00-Getting-Started/README.md) | Beginner | Set up your computer and put your first page in a browser. |
| 1 | [Introduction to HTML](HTML%20Block/01-Introduction/README.md) | Beginner | What HTML is, what tags and elements are, and how a browser reads them. |
| 2 | [Document Structure](HTML%20Block/02-Document-Structure/README.md) | Beginner | The skeleton every HTML page needs: doctype, html, head and body. |
| 3 | [Text Elements](HTML%20Block/03-Text-Elements/README.md) | Beginner | Headings, paragraphs, emphasis, quotations, code and other text elements. |
| 4 | [Links and Navigation](HTML%20Block/04-Links-and-Navigation/README.md) | Beginner | Connect pages, sections, files, email addresses and phone numbers. |
| 5 | [Semantic HTML](HTML%20Block/05-Semantic-HTML/README.md) | Beginner | Choose elements that describe what each part of a page is for. |
| 6 | [Images and Media](HTML%20Block/06-Images-and-Media/README.md) | Beginner | Add images people can see, understand and load quickly. |
| 7 | [Lists](HTML%20Block/07-Lists/README.md) | Beginner | Group items with bulleted, numbered and description lists. |
| 8 | [Tables](HTML%20Block/08-Tables/README.md) | Beginner | Show data in rows and columns that everyone can follow. |
| 9 | [Forms](HTML%20Block/09-Forms/README.md) | Intermediate | Collect information with inputs, labels and built-in validation. |
| 10 | [Attributes and Global Attributes](HTML%20Block/10-Attributes-and-Global-Attributes/README.md) | Intermediate | Configure elements, and learn the attributes that work everywhere. |
| 11 | [Entities and Symbols](HTML%20Block/11-Entities-and-Symbols/README.md) | Intermediate | Show reserved characters and special symbols safely. |
| 12 | [Audio and Video](HTML%20Block/12-Audio-and-Video/README.md) | Intermediate | Add players with controls, several formats, captions and transcripts. |
| 13 | [Embedded Content and SVG](HTML%20Block/13-Embedded-Content-and-SVG/README.md) | Advanced | Show other pages and files inside yours, and draw with SVG. |
| 14 | [Scripts and HTML Resources](HTML%20Block/14-Scripts-and-HTML-Resources/README.md) | Advanced | How HTML loads scripts and other files, in which order, and what to show when scripts do not run. |
| 15 | [Accessibility](HTML%20Block/15-Accessibility/README.md) | Advanced | Build and test pages that everyone can use. |
| 16 | [Exercises and Projects](HTML%20Block/16-Exercises/README.md) | Practice | Guided projects, challenges where you choose the elements, and complete websites. |

</details>

### CSS course

<details>
<summary>Lessons 0 to 30</summary>

| | Lesson | Level | What it covers |
|---|---|---|---|
| 0 | [Getting Started](CSS%20Block/00-Getting-Started/README.md) | Beginner | Connect your first stylesheet to a page and see the change in your browser. |
| 1 | [Introduction and Syntax](CSS%20Block/01-Introduction-and-Syntax/README.md) | Beginner | What CSS is, how a rule is written, and the three places CSS can live. |
| 2 | [Basic Selectors](CSS%20Block/02-Basic-Selectors/README.md) | Beginner | Choose exactly which elements to style. |
| 3 | [Cascade and Inheritance](CSS%20Block/03-Cascade-and-Inheritance/README.md) | Beginner | Learn which rule wins when several rules style the same element. |
| 4 | [Colours](CSS%20Block/04-Colours/README.md) | Beginner | Add colour, and keep text easy to read. |
| 5 | [Text and Fonts](CSS%20Block/05-Text-and-Fonts/README.md) | Beginner | Choose fonts and spacing that make text comfortable to read. |
| 6 | [Box Model](CSS%20Block/06-Box-Model/README.md) | Beginner | Every element is a box. Learn to control its padding, border, margin and shadow. |
| 7 | [Display and Normal Flow](CSS%20Block/07-Display-and-Normal-Flow/README.md) | Beginner | Learn how the browser places elements before you use any layout tools. |
| 8 | [Sizes, Units and Overflow](CSS%20Block/08-Sizes-Units-and-Overflow/README.md) | Beginner | Pick the right unit, let boxes adapt, and handle content that does not fit. |
| 9 | [Backgrounds and Images](CSS%20Block/09-Backgrounds-and-Images/README.md) | Beginner | Put pictures and gradients behind content, and fit images neatly into any space. |
| 10 | [Links, Lists and Generated Content](CSS%20Block/10-Links-Lists-and-Generated-Content/README.md) | Beginner | Style links and lists, and add small decorations from CSS. |
| 11 | [Flexbox](CSS%20Block/11-Flexbox/README.md) | Intermediate | Arrange items in a row or a column, and share the space between them. |
| 12 | [Grid](CSS%20Block/12-Grid/README.md) | Intermediate | Build layouts with rows and columns at the same time. |
| 13 | [Positioning and Stacking](CSS%20Block/13-Positioning-and-Stacking/README.md) | Intermediate | Move elements out of their usual place, and control what sits on top. |
| 14 | [Responsive Design](CSS%20Block/14-Responsive-Design/README.md) | Intermediate | Make one page work well on phones, tablets and large screens. |
| 15 | [Custom Properties](CSS%20Block/15-Custom-Properties/README.md) | Intermediate | Store values once, reuse them everywhere, and add a dark theme. |
| 16 | [Tables and Forms](CSS%20Block/16-Tables-and-Forms/README.md) | Intermediate | Make tables easy to scan and forms easy to fill in. |
| 17 | [More Selectors](CSS%20Block/17-More-Selectors/README.md) | Intermediate | Select elements by position, by exception and by what they contain. |
| 18 | [Transforms and Transitions](CSS%20Block/18-Transforms-and-Transitions/README.md) | Intermediate | Move, turn and resize elements, and make changes smooth. |
| 19 | [Animations](CSS%20Block/19-Animations/README.md) | Advanced | Create movement with several steps that can start and repeat by itself. |
| 20 | [Modern CSS](CSS%20Block/20-Modern-CSS/README.md) | Advanced | Use newer features that make components smarter and stylesheets shorter. |
| 21 | [Organising CSS](CSS%20Block/21-Organising-CSS/README.md) | Advanced | Keep a growing stylesheet easy to read, change and share. |
| 22 | [Visual Effects](CSS%20Block/22-Visual-Effects/README.md) | Advanced | Use filters, shapes, masks and blending to create effects without an image editor. |
| 23 | [Languages and Print](CSS%20Block/23-Languages-and-Print/README.md) | Advanced | Make layouts that work in every language, and pages that print well. |
| 24 | [Accessibility](CSS%20Block/24-Accessibility/README.md) | Advanced | Check that your design works for everyone, however they use the web. |
| 25 | [Debugging and Performance](CSS%20Block/25-Debugging-and-Performance/README.md) | Advanced | Find out why CSS does not work, and keep pages fast. |
| 26 | [Floats and Columns](CSS%20Block/26-Floats-and-Columns/README.md) | Advanced | Let text flow around pictures, split it into columns, and understand older layouts. |
| 27 | [Scrolling](CSS%20Block/27-Scrolling/README.md) | Advanced | Make scrolling smooth, precise and comfortable, without JavaScript. |
| 28 | [Anchor Positioning](CSS%20Block/28-Anchor-Positioning/README.md) | Advanced | Attach menus and tooltips to a button, and let the browser find room for them. |
| 29 | [CSS with SVG and JavaScript](CSS%20Block/29-CSS-with-SVG-and-JavaScript/README.md) | Advanced | Style drawings, animate between views, and see how scripts work with CSS. |
| 30 | [Projects](CSS%20Block/30-Projects/README.md) | Practice | Build complete pages, repair a broken one and clean up a messy one, with starter files and solutions. |

</details>

### JavaScript course

<details>
<summary>Lessons 0 to 80</summary>

**Language**

| | Lesson | What it covers |
|---|---|---|
| 0 | [Getting Started](JS%20Block/00-Getting-Started/README.md) | Connect your first script to a page, and make the page respond to a click. |
| 1 | [Values and Variables](JS%20Block/01-Values-and-Variables/README.md) | Store information under a name, and learn what kinds of values JavaScript has. |
| 2 | [Numbers](JS%20Block/02-Numbers/README.md) | Calculate, round and choose random numbers, and avoid the usual surprises with decimals. |
| 3 | [Strings](JS%20Block/03-Strings/README.md) | Join, search, cut and clean up text. |
| 4 | [Comparing and Converting](JS%20Block/04-Comparing-and-Converting/README.md) | Compare values, turn text into numbers, and know when JavaScript converts for you. |
| 5 | [Making Decisions](JS%20Block/05-Making-Decisions/README.md) | Run different code in different situations. |
| 6 | [Loops](JS%20Block/06-Loops/README.md) | Repeat instructions without writing them again. |
| 7 | [Functions](JS%20Block/07-Functions/README.md) | Give a name to a set of instructions, and use it whenever you need it. |
| 8 | [Arrays](JS%20Block/08-Arrays/README.md) | Keep many values in one ordered list. |
| 9 | [Objects](JS%20Block/09-Objects/README.md) | Describe one thing with several named values. |
| 10 | [Array Methods](JS%20Block/10-Array-Methods/README.md) | Transform, filter, search and sort lists without writing loops. |
| 11 | [Copying, Destructuring and JSON](JS%20Block/11-Copying-Destructuring-and-JSON/README.md) | Copy data safely, take it apart in one line, and turn it into text and back. |
| 12 | [Scope and Closures](JS%20Block/12-Scope-and-Closures/README.md) | Find out where a variable can be used, and let functions remember values. |
| 13 | [Errors and Debugging](JS%20Block/13-Errors-and-Debugging/README.md) | Find mistakes quickly, and keep your program working when something goes wrong. |
| 14 | [The this Keyword](JS%20Block/14-The-this-Keyword/README.md) | Let one function work with many objects, and avoid losing the object on the way. |
| 15 | [Classes](JS%20Block/15-Classes/README.md) | Create many objects of the same kind from one description. |
| 16 | [Maps and Sets](JS%20Block/16-Maps-and-Sets/README.md) | Store unique values and fast lookups with the right collection. |
| 17 | [Dates and Intl](JS%20Block/17-Dates-and-Intl/README.md) | Work with dates and times, and show them in the reader's own language. |
| 18 | [Regular Expressions](JS%20Block/18-Regular-Expressions/README.md) | Describe a pattern once, and use it to check, find and replace text. |
| 19 | [Modules](JS%20Block/19-Modules/README.md) | Split a program into files, and share only what other files need. |
| 20 | [Promises](JS%20Block/20-Promises/README.md) | Work with results that arrive later, without stopping the page. |
| 21 | [Async and Await](JS%20Block/21-Async-and-Await/README.md) | Write asynchronous steps like normal code, and run several tasks together. |
| 22 | [npm and Code Quality](JS%20Block/22-npm-and-Code-Quality/README.md) | Use code that others have written, and let tools find mistakes for you. |
| 23 | [Testing](JS%20Block/23-Testing/README.md) | Let the computer check that your code still works after every change. |

**Browser**

| | Lesson | What it covers |
|---|---|---|
| 24 | [Select and Change](JS%20Block/24-Select-and-Change/README.md) | Find any part of a page and change its text, look and attributes. |
| 25 | [Create and Remove](JS%20Block/25-Create-and-Remove/README.md) | Build parts of a page from data, and remove them again. |
| 26 | [Events](JS%20Block/26-Events/README.md) | React to clicks, typing and key presses. |
| 27 | [Bubbling and Delegation](JS%20Block/27-Bubbling-and-Delegation/README.md) | Handle many elements with one listener, and send your own events. |
| 28 | [Forms and Validation](JS%20Block/28-Forms-and-Validation/README.md) | Read what visitors enter, check it, and explain mistakes clearly. |
| 29 | [Storing Data](JS%20Block/29-Storing-Data/README.md) | Remember data after the page is closed. |
| 30 | [State and Rendering](JS%20Block/30-State-and-Rendering/README.md) | Keep the data in one place, and let the page follow it. |
| 31 | [HTTP and Fetch](JS%20Block/31-HTTP-and-Fetch/README.md) | Load data from a server and show it on the page. |
| 32 | [Reliable Requests](JS%20Block/32-Reliable-Requests/README.md) | Handle slow networks, repeated requests and answers in the wrong order. |
| 33 | [URLs and History](JS%20Block/33-URLs-and-History/README.md) | Read and build addresses, and make the back button work. |
| 34 | [Accessible Interfaces](JS%20Block/34-Accessible-Interfaces/README.md) | Build menus, dialogs and messages that work for everybody. |
| 35 | [Files and Device Features](JS%20Block/35-Files-and-Device-Features/README.md) | Work with files, the clipboard, the location and other features of the device. |
| 36 | [Observers and Smooth Updates](JS%20Block/36-Observers-and-Smooth-Updates/README.md) | React to what becomes visible, and keep the page moving smoothly. |
| 37 | [Animation and Canvas](JS%20Block/37-Animation-and-Canvas/README.md) | Move elements and draw your own pictures. |
| 38 | [Web Components](JS%20Block/38-Web-Components/README.md) | Create your own HTML elements that work in every project. |
| 39 | [Offline Apps](JS%20Block/39-Offline-Apps/README.md) | Make a page that opens without a network and keeps its data. |
| 40 | [Workers and Tabs](JS%20Block/40-Workers-and-Tabs/README.md) | Move heavy work to the background, and let several tabs talk to each other. |
| 41 | [Browser Security](JS%20Block/41-Browser-Security/README.md) | Protect your visitors from code and requests that you did not write. |
| 42 | [Performance and Memory](JS%20Block/42-Performance-and-Memory/README.md) | Measure what is slow, repair it, and find memory that is never freed. |
| 43 | [Build Tools](JS%20Block/43-Build-Tools/README.md) | Use Vite to develop comfortably and to create small files for the web. |
| 44 | [Browser Testing](JS%20Block/44-Browser-Testing/README.md) | Test your pages automatically, from single functions to complete visits. |
| 45 | [Structure and Publishing](JS%20Block/45-Structure-and-Publishing/README.md) | Organise a growing project, and put it on the internet. |

**Language in depth**

| | Lesson | What it covers |
|---|---|---|
| 46 | [How Code Runs](JS%20Block/46-How-Code-Runs/README.md) | See what the engine does with your code, step by step. |
| 47 | [Event Loop](JS%20Block/47-Event-Loop/README.md) | Understand in which order waiting code runs. |
| 48 | [Objects Up Close](JS%20Block/48-Objects-Up-Close/README.md) | Control how properties behave: hidden, read-only or calculated. |
| 49 | [Prototypes](JS%20Block/49-Prototypes/README.md) | Discover how objects share methods, and what classes really do. |
| 50 | [Iterators and Generators](JS%20Block/50-Iterators-and-Generators/README.md) | Make your own objects work with for...of, and create values one at a time. |
| 51 | [Functional Style and Recursion](JS%20Block/51-Functional-Style-and-Recursion/README.md) | Build programs from small, predictable functions, and solve nested problems. |
| 52 | [Proxy and Reflect](JS%20Block/52-Proxy-and-Reflect/README.md) | Step in when somebody reads or changes an object. |
| 53 | [Binary Data](JS%20Block/53-Binary-Data/README.md) | Read and write raw bytes: images, sound, files and network data. |
| 54 | [Memory and Engines](JS%20Block/54-Memory-and-Engines/README.md) | Know what the engine removes, what it makes faster, and how to close things reliably. |
| 55 | [Specification and New Features](JS%20Block/55-Specification-and-New-Features/README.md) | Read the official rules, and judge whether a new feature is ready. |

**Server**

| | Lesson | What it covers |
|---|---|---|
| 56 | [Node Basics](JS%20Block/56-Node-Basics/README.md) | Run JavaScript outside the browser and write your first command-line program. |
| 57 | [Files and Paths](JS%20Block/57-Files-and-Paths/README.md) | Read, write and organise files on a computer. |
| 58 | [CommonJS and ES Modules](JS%20Block/58-CommonJS-and-ES-Modules/README.md) | Understand both module systems of Node.js and how packages are found. |
| 59 | [Streams and Buffers](JS%20Block/59-Streams-and-Buffers/README.md) | Work with files that are larger than the memory, piece by piece. |
| 60 | [HTTP Server](JS%20Block/60-HTTP-Server/README.md) | Build a web server with nothing but Node.js. |
| 61 | [Express](JS%20Block/61-Express/README.md) | Write servers faster with the most widely used framework for Node.js. |
| 62 | [REST API Design](JS%20Block/62-REST-API-Design/README.md) | Design an API that others understand without asking you. |
| 63 | [Validation and Errors](JS%20Block/63-Validation-and-Errors/README.md) | Accept only good data, and answer mistakes in a helpful way. |
| 64 | [SQL Basics](JS%20Block/64-SQL-Basics/README.md) | Store data that lasts, and ask questions about it. |
| 65 | [PostgreSQL in Practice](JS%20Block/65-PostgreSQL-in-Practice/README.md) | Use a database that many programs can work with at the same time. |
| 66 | [NoSQL and ORMs](JS%20Block/66-NoSQL-and-ORMs/README.md) | Know document databases and libraries that write SQL for you. |
| 67 | [Project Structure](JS%20Block/67-Project-Structure/README.md) | Divide a server into parts that you can understand, test and exchange. |
| 68 | [Passwords and Sessions](JS%20Block/68-Passwords-and-Sessions/README.md) | Let visitors register and log in safely. |
| 69 | [Tokens, OAuth and Permissions](JS%20Block/69-Tokens-OAuth-and-Permissions/README.md) | Understand signed tokens, "Sign in with…" and rules about who may do what. |
| 70 | [Securing a Server](JS%20Block/70-Securing-a-Server/README.md) | Close the typical holes of a web server. |
| 71 | [Uploads and Outside Services](JS%20Block/71-Uploads-and-Outside-Services/README.md) | Accept files, and work with payment, email and other services. |
| 72 | [API Testing](JS%20Block/72-API-Testing/README.md) | Test a server through its real addresses, with a real database. |
| 73 | [Real Time](JS%20Block/73-Real-Time/README.md) | Send news to visitors the moment it happens. |
| 74 | [Caching](JS%20Block/74-Caching/README.md) | Keep results ready instead of calculating them again and again. |
| 75 | [Background Jobs](JS%20Block/75-Background-Jobs/README.md) | Do slow work after the answer, without losing any of it. |
| 76 | [Threads and Processes](JS%20Block/76-Threads-and-Processes/README.md) | Use all cores of the processor, and start other programs. |
| 77 | [Logging and Monitoring](JS%20Block/77-Logging-and-Monitoring/README.md) | See what your server does when you are not watching. |
| 78 | [Deployment](JS%20Block/78-Deployment/README.md) | Bring a server to the internet, safely and again and again. |
| 79 | [Growing Beyond One Server](JS%20Block/79-Growing-Beyond-One-Server/README.md) | Know what changes when one server is no longer enough, and when it is. |

**Practice**

| | Lesson | What it covers |
|---|---|---|
| 80 | [Projects](JS%20Block/80-Projects/README.md) | Build complete programs, pages and servers, with starter files, tests and solutions. |

</details>

## Projects

The CSS and JavaScript projects have starter files and solutions, except your own portfolio at the end of the CSS course. In the HTML course, the first projects have both, and the larger ones are briefs that you build alone. Try each project yourself before you open a solution.

| Course | Some of the projects | All projects |
|---|---|---|
| **HTML** | Profile page, image gallery, registration form, bakery website | [Exercises and Projects](HTML%20Block/16-Exercises/README.md) |
| **CSS** | Landing page, three-page website, dashboard, a broken page to repair | [CSS projects](CSS%20Block/30-Projects/README.md) |
| **JavaScript** | Calculator, task manager, weather dashboard, live chat, shop backend | [JavaScript projects](JS%20Block/80-Projects/README.md) |

## For quick revision

Open these files in your browser:

| | Web | HTML | CSS | JavaScript |
|---|---|---|---|---|
| Cheat sheet | `Web Block/cheat-sheet.html` | `HTML Block/cheat-sheet.html` | `CSS Block/cheat-sheet.html` | `JS Block/cheat-sheet.html` |
| Glossary | `Web Block/glossary.html` | `HTML Block/glossary.html` | `CSS Block/glossary.html` | `JS Block/glossary.html` |
| Search every topic, test yourself | `Web Block/revise.html` | `HTML Block/revise.html` | `CSS Block/revise.html` | `JS Block/revise.html` |

## What is in this repository

```
Learn_Web_Development/
├── index.html              choose a course
├── 404.html                shown for a wrong address
├── assets/                 files for the first page, icons and pictures
├── Web Block/              how the web works
├── HTML Block/             the HTML course
├── CSS Block/              the CSS course
└── JS Block/               the JavaScript course
    ├── index.html          home page: lessons, progress and playground
    ├── cheat-sheet.html
    ├── glossary.html
    ├── revise.html         search and test questions
    ├── serve.js            small local server, only in this course
    ├── 07-Functions/       one folder for each lesson
    │   ├── index.html      the lesson
    │   ├── README.md       a short summary
    │   └── examples/       files to change
    └── 80-Projects/        starter files and solutions
```

The other courses are organised in the same way. The web course has a `walkthrough.html` and interactive pictures instead of `examples` and projects.

## Questions

**Can I read the lessons on GitHub?** The README files give you a summary of each lesson. For the full lesson, download the repository and open it in a browser.

**Can I skip lessons?** Yes, if you can answer the quiz at the end. New to the subject? Keep the order, because each lesson uses the earlier ones.

**An example does not work. What now?** From JavaScript lesson 19, check first that `node serve.js` is running. If it still fails, [open an issue](https://github.com/adithyakumar-a4n/Learn_Web_Development/issues) with the page and what you saw.

**Are TypeScript and React included?** No. These courses teach the languages of the web themselves, which you need before both.

## Contributing

Corrections and suggestions are welcome, also small ones such as a typo. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). You may use, change and share this material if you keep the copyright notice. The portrait photos of the creator are not included. The 3D café on the first page and the models of the web course use [Three.js](https://threejs.org) under the [MIT licence](assets/three/LICENSE) and [GSAP](https://gsap.com), which is free under its own [licence](https://gsap.com/standard-license). Its headings use [Young Serif](https://github.com/noirblancrouge/YoungSerif) under the [SIL Open Font License](assets/fonts/LICENSE). The web course uses [Overpass](https://github.com/RedHatOfficial/Overpass) under the [same licence](Web%20Block/assets/overpass-license.txt). Sources and licences for the CSS course photos are in [CREDITS.md](CSS%20Block/assets/CREDITS.md).

## Creator

Created by Adithya Kumar, a Computer Science Engineering student specialising in AI and Machine Learning: [GitHub](https://github.com/adithyakumar-a4n), [LinkedIn](https://www.linkedin.com/in/adithyakumar07/).

If the courses help you, give the repository a star so that others can find it.
