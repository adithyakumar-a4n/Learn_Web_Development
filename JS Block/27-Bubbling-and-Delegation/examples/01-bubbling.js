for (const name of ["section", "div", "button"]) {
    document.querySelector(name).addEventListener("click", () => {
        console.log(name);
    });
}
