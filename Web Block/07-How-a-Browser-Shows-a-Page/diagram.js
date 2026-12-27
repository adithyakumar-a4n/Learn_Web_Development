createFlow("#render", {
    model: {
        boards: [[0, 0, 7.4, 3.6, "oak"]],
        things: {
            code: { kind: "board", at: [-2.05, -0.5], label: "What arrives" },
            you: { kind: "laptop", at: [1.6, 0], label: "What the browser makes" },
        },
        view: { x: 0, y: 0.95, z: 0, wide: 7.6, high: 3.7, up: 0.36 },
        screens: (story, step) => ({
            code: { kind: "text", size: 58, lines: ["<body>", "  <h1>Menu</h1>", "  <p>Latte: 160</p>", "  <button>Order</button>", "</body>", ...(step > 2 ? ["# h1 { background: brown }", "# button {", "#   background: green }"] : [])] },
            you: { address: "cafe.example/menu", secure: true, body: ["bytes", "tree", "rules", "layout", "painted", "ordered"][step - 1] },
        }),
    },
});

// Shows the reader's HTML as a tree. DOMParser builds the DOM without running anything.
const builderHtml = document.querySelector("#builder-html");
const builderCss = document.querySelector("#builder-css");

function drawTree(node, before = "") {
    const children = [...node.childNodes].filter((child) => child.nodeType === 1 || (child.nodeType === 3 && child.data.trim()));
    return children.flatMap((child, i) => {
        const last = i === children.length - 1;
        const name = child.nodeType === 1 ? child.localName : `"${child.data.trim().replace(/\s+/g, " ")}"`;
        return [`${before}${last ? "└─ " : "├─ "}${name}`, ...drawTree(child, `${before}${last ? "   " : "│  "}`)];
    });
}
function buildPage() {
    const { body } = new DOMParser().parseFromString(builderHtml.value, "text/html");
    document.querySelector("#builder-tree").textContent = ["body", ...drawTree(body)].join("\n");
    document.querySelector("#builder-page").srcdoc = `<style>${builderCss.value}</style>${builderHtml.value}`;
}
builderHtml.addEventListener("input", buildPage);
builderCss.addEventListener("input", buildPage);
buildPage();
