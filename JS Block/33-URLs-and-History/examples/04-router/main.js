const views = { home: "Home", menu: "Menu", contact: "Contact" };
const heading = document.querySelector("h1");

function render() {
    const view = new URLSearchParams(location.search).get("view") ?? "home";
    const title = Object.hasOwn(views, view) ? views[view] : "Page not found";
    heading.textContent = title;
    document.title = title;
}

document.querySelector("nav").addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    history.pushState(null, "", link.href);
    render();
    heading.focus();
});

addEventListener("popstate", render);
render();
