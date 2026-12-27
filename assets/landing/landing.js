// The page works without this file. It moves the camera while you scroll, connects the 3D café
// (cafe.js) to the code that visitors can change, and shows how many lessons they have finished.

// Finished lessons: the course pages save them in this browser.
for (const note of document.querySelectorAll("[data-course]")) {
    try {
        // Lessons are numbered from 0, and the projects come after the last one. Count only lessons.
        const lessons = parseInt(note.textContent);
        const count = JSON.parse(localStorage.getItem(note.dataset.course)).filter((id) => id < lessons).length;
        if (count > 0) note.textContent = `${count}\u00a0of\u00a0${lessons} done`;
    } catch {
        // Nothing saved, or storage is blocked.
    }
}

const root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const narrow = matchMedia("(max-width: 55rem) and (max-aspect-ratio: 23/20)");

const DRINKS = {
    latte: { price: 160, coffee: "#7a4d30", milk: "#f8ead2", art: "leaf", fill: 1 },
    cappuccino: { price: 150, coffee: "#5e3a24", milk: "#fbf3e4", art: "foam", fill: 1 },
    espresso: { price: 120, coffee: "#54301a", milk: "#a8774a", art: "crema", fill: 0.35 },
    "filter coffee": { price: 40, coffee: "#75482c", milk: "#c9a27c", art: "bubbles", fill: 0.9 },
};

// Connects the counter to scrolling, the pointer and the code on the sheets.
function tellStory(cafe) {
    const { canvas, hop, state, items, drink: liquid, surface, jug, writeScreen, writeSlip } = cafe;
    gsap.registerPlugin(ScrollTrigger);
    const find = (selector) => document.querySelector(selector);
    const wait = (seconds) => (calm ? 0 : seconds);
    const SLOWLY = calm ? 1 : 0.006; // how fast stirred milk returns to the drawn art

    // Scrolling. One unit is 1% of the window height. The first screen is 100, each step is 185.
    // The text of a step is in place 160, 345, 530, 715 and 900 units from the top.
    const LENGTH = 925;
    const story = gsap.timeline({ paused: true, defaults: { duration: 80, ease: "sine.inOut" } })
        // The web: an order slip lands on the counter
        .to(state, { view: 1 }, 50)
        .to(state, { order: 1, duration: 40, ease: "sine.in" }, 60)
        // HTML: the styles go, and only plain things are left
        .to(state, { order: 0, duration: 35 }, 232)
        .to(state, { view: 2 }, 235)
        .to(state, { plaster: 9, duration: 80, ease: "power1.in" }, 230)
        .to(state, { fill: 0, duration: 30 }, 235)
        // CSS: the finished look rises from the counter
        .to(state, { view: 3 }, 420)
        .to(state, { paint: 9, duration: 85, ease: "power1.in" }, 425)
        // JavaScript: evening comes, and the cup moves under the machine
        .to(state, { view: 4 }, 610)
        .to(state, { evening: 1 }, 605)
        .to(state, { serve: 1, duration: 60 }, 625)
        // Where to begin: the cup returns, and the camera looks down into it
        .to(state, { serve: 0, duration: 55 }, 785)
        .to(state, { view: 5, duration: 90 }, 795)
        .to(state, { evening: 0.35 }, 800)
        .to(state, { cup: 1, fill: 1, duration: 40 }, 795)
        .to({}, { duration: 1 }, LENGTH - 1);

    let part = 0;
    root.dataset.part = part;
    const moveTo = ({ progress }) => {
        const at = progress * LENGTH;
        const now = at < 70 ? 0 : at < 250 ? 1 : at < 450 ? 2 : at < 635 ? 3 : at < 820 ? 4 : 5;
        if (now !== part) {
            if (part === 1) endOrder();
            part = now;
            if (part === 1) startOrder();
            root.dataset.part = part;
            gsap.to(state, { spin: 0, duration: 0.8, overwrite: "auto" });
        }
        if (calm) story.time([0, 172, 357, 542, 727, LENGTH][now]);
    };
    ScrollTrigger.create({
        trigger: "#story",
        start: "top top",
        end: "bottom bottom",
        onUpdate: moveTo,
        ...(calm ? {} : { animation: story, scrub: 0.6 }),
    });

    for (const sheet of document.querySelectorAll(".sheet")) sheet.disabled = false;

    // The web: the order goes to the machine as a slip of paper, and the coffee comes back with the answer
    const answer = find("#answer");
    const wish = find("#order");
    let ordering = null;
    let ordered = false;
    const layOrder = () => writeSlip("Request", ["GET", wish.value], ["to cafe.example"], "#0f6b62");
    function sendOrder() {
        const path = wish.value;
        const [status, words, text] = !hasCup() ? ["500", "Internal Server Error", "The cup is missing."]
            : path === "/tea" ? ["404", "Not Found", "Sorry, we only make coffee."]
                : ["200", "OK", "One coffee. Enjoy!"];
        const good = status === "200";
        ordered = true;
        ordering?.kill();
        layOrder();
        state.flowing = 0;
        answer.classList.remove("error");
        answer.textContent = "On its way…";
        writeScreen("Ready");
        ordering = gsap.timeline()
            .set(state, { slip: 0 }, 0)
            .to(state, { hand: 1, duration: wait(0.9), ease: "sine.inOut" }, 0)
            .to(state, { empty: 1, duration: wait(0.5) }, 0)
            .to(state, { slip: 1, duration: wait(1.3), ease: "power2.inOut" }, wait(0.5))
            .add(() => {
                writeScreen(path);
                writeSlip("Response", [status, words.replace("Internal ", "")], [good ? "Your coffee" : "No coffee"], good ? "#a8500a" : "#a3101a");
            }, wait(1.9));
        const back = good ? 4.1 : 2.8;
        if (good) {
            ordering.to(state, { flowing: 1, duration: wait(0.25) }, wait(2.2))
                .to(state, { empty: 0, duration: wait(1.5), ease: "none" }, wait(2.3))
                .to(state, { flowing: 0, duration: wait(0.25) }, wait(3.7))
                .to(state, { hand: 0, duration: wait(1.2), ease: "sine.inOut" }, wait(back));
        }
        ordering.to(state, { slip: 0, duration: wait(1.3), ease: "power2.inOut" }, wait(back))
            .add(() => {
                writeScreen(status);
                answer.textContent = `HTTP/1.1 ${status} ${words}\n\n${text}`;
                answer.classList.toggle("error", !good);
            }, wait(back + 1));
    }
    // The first order is sent for the visitor, so that everybody sees how it works.
    function startOrder() {
        if (ordered) return;
        layOrder();
        ordering = gsap.timeline().to(state, { hand: 1, empty: 1, duration: wait(0.9), ease: "sine.inOut" }, 0);
        if (!calm) ordering.add(sendOrder, 1.6);
    }
    function endOrder() {
        ordering?.kill();
        ordering = null;
        gsap.to(state, { hand: 0, empty: 0, flowing: 0, duration: wait(0.6), ease: "sine.inOut" });
        writeScreen("Ready");
    }
    layOrder();
    find("#send").addEventListener("click", sendOrder);
    wish.addEventListener("change", () => {
        ordering?.kill();
        layOrder();
        state.slip = state.flowing = 0;
        answer.classList.remove("error");
        answer.textContent = "Not sent yet.";
    });

    // HTML: take things out and put them back
    const lines = [...document.querySelectorAll(".item")];
    const cupLine = find('[data-item="cup"]');
    const hasCup = () => cupLine.ariaPressed === "true";
    let tagged = null;
    const lift = (name, up) => gsap.to(items[name].userData, { lift: up, duration: wait(0.3), ease: "sine.out", overwrite: "auto" });
    function setItem(line, on) {
        line.ariaPressed = on;
        gsap.to(items[line.dataset.item].userData, { here: on ? 1 : 0, lift: 0, duration: wait(0.45), ease: on ? "power2.out" : "power2.in", overwrite: true });
        for (const note of document.querySelectorAll(".missing")) note.hidden = hasCup();
        cafe.resize();
    }
    for (const line of lines) {
        const name = line.dataset.item;
        line.addEventListener("click", () => setItem(line, line.ariaPressed !== "true"));
        for (const type of ["pointerenter", "focus"]) {
            line.addEventListener(type, () => { tagged = name; if (line.ariaPressed === "true") lift(name, 0.08); });
        }
        for (const type of ["pointerleave", "blur"]) {
            line.addEventListener(type, () => { tagged = null; lift(name, 0); });
        }
    }
    for (const button of document.querySelectorAll(".missing button")) {
        button.addEventListener("click", () => {
            const sheet = button.closest(".text").querySelector(".sheet");
            setItem(cupLine, true);
            sheet.querySelector("button, input").focus({ preventScroll: true });
            say("The cup is back. Run the code again.");
            writeScreen("Ready");
        });
    }

    // CSS: colours and shape
    for (const choice of document.querySelectorAll('.css [type="radio"]')) {
        const use = () => {
            if (!choice.checked) return;
            cafe.paintPart(choice.name, choice.value);
            find(`#${choice.name}-color`).textContent = choice.value;
        };
        choice.addEventListener("change", use);
        use(); // The browser may remember an earlier choice.
    }
    const round = find("#cup-round");
    const reshape = () => {
        cafe.shapeCup(round.value / 100);
        find("#cup-round-code").textContent = `${round.value}px`;
    };
    round.addEventListener("input", reshape);
    reshape();

    // JavaScript: make the drink
    const output = find("#console");
    let cups = 0;
    let making = null;
    function say(text, isError = false) {
        output.textContent = text;
        output.classList.toggle("error", isError);
    }
    function brew() {
        const name = find("#drink").value.replaceAll('"', "");
        const drink = DRINKS[name];
        making?.kill();
        state.flowing = state.shake = state.pressure = 0;
        if (!hasCup()) {
            say("TypeError: Cannot read properties of null (reading 'fill')", true);
            writeScreen("No cup");
            return;
        }
        say("Grinding the beans…");
        writeScreen("Grinding");
        making = gsap.timeline()
            .to(state, { brewed: 0, duration: wait(0.4) }, 0)
            .to(state, { shake: 1, duration: wait(0.2) }, 0)
            .to(state, { shake: 0, duration: wait(0.2) }, wait(0.9))
            .add(() => {
                liquid.coffee.value.set(drink.coffee);
                liquid.milk.value.set(drink.milk);
                surface.drawArt(drink.art);
                surface.heal = 1;
                say(`Grinding the beans…\nPouring the ${name}…`);
                writeScreen("Pouring");
            }, wait(1.1))
            .to(state, { pressure: 1, duration: wait(0.6), ease: "power2.out" }, wait(1.1))
            .to(state, { flowing: 1, duration: wait(0.25) }, wait(1.4))
            .to(state, { brewed: drink.fill, duration: wait(2.2), ease: "none" }, wait(1.5))
            .to(state, { flowing: 0, duration: wait(0.3) }, wait(3.6))
            .to(state, { pressure: 0, duration: wait(0.7), ease: "power1.in" }, wait(3.7))
            .add(() => {
                cups += 1;
                surface.heal = SLOWLY;
                say(`${name[0].toUpperCase()}${name.slice(1)} ready. That is ₹${drink.price}.\nCups made: ${cups}`);
                writeScreen(`₹${drink.price}`);
            }, wait(3.9));
    }
    find("#brew").addEventListener("click", brew);

    // The end: plain coffee, ready for the visitor's own picture
    find("#again").addEventListener("click", () => {
        surface.drawArt("plain");
        surface.heal = calm ? 1 : 0.06;
    });

    // The pointer stirs the coffee, pours milk, moves the beans and turns the view.
    let pointer = null;
    let last = null;
    let press = null;
    let stirred = 0;
    const place = (event) => {
        const box = canvas.getBoundingClientRect();
        return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    canvas.addEventListener("pointerdown", (event) => {
        pointer = place(event);
        const target = cafe.aim(pointer.x, pointer.y);
        press = { x: pointer.x, y: pointer.y, spin: state.spin, pouring: Boolean(target.coffee), moved: false };
        if (press.pouring) {
            surface.heal = part === 5 ? 0 : 0.002;
            gsap.to(liquid.milk.value, { r: 0.92, g: 0.82, b: 0.65, duration: 0.6 });
            last = target.coffee.uv.clone();
        }
        canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener("pointermove", (event) => {
        pointer = place(event);
        if (press && !press.pouring && Math.abs(pointer.x - press.x) > 6) {
            press.moved = true;
            gsap.killTweensOf(state, "spin");
            state.spin = gsap.utils.clamp(-0.75, 0.75, press.spin - (pointer.x - press.x) * 0.004);
        }
    });
    const release = () => {
        if (press?.pouring && part !== 5) surface.heal = SLOWLY;
        press = null;
    };
    canvas.addEventListener("pointerup", (event) => {
        if (press && !press.moved && !press.pouring) {
            const target = cafe.aim(press.x, press.y);
            const name = part === 2 ? target.item() : null;
            if (name) setItem(find(`[data-item="${name}"]`), false);
            else if (part === 4 && target.machine()) brew();
            else if (target.ground && !calm) hop(target.ground);
        }
        release();
        if (event.pointerType !== "mouse") pointer = last = null;
    });
    canvas.addEventListener("pointercancel", () => { release(); pointer = null; });
    canvas.addEventListener("pointerleave", () => { pointer = null; last = null; });

    if (!calm) {
        addEventListener("pointermove", (event) => {
            if (event.pointerType !== "mouse" || press) return;
            gsap.to(state, { lookX: event.clientX / innerWidth - 0.5, lookY: event.clientY / innerHeight - 0.5, duration: 1.4, ease: "power2.out", overwrite: "auto" });
        });
        gsap.from(state, { near: 1, duration: 2.4, ease: "power3.out" });
    }

    // A label for the thing in use, or a hint above the cup until somebody stirs it
    const tag = find("#tag");
    const canHover = matchMedia("(hover: hover)").matches;
    function label() {
        const shown = part === 2 && tagged && items[tagged].visible ? tagged : null;
        const hint = !shown && !calm && part === 0 && stirred < 25 && state.near < 0.05 && scrollY < innerHeight * 0.2;
        tag.style.opacity = shown || hint ? 1 : 0;
        if (!shown && !hint) return;
        tag.classList.toggle("code", Boolean(shown));
        tag.textContent = shown ? `<li>${shown[0].toUpperCase()}${shown.slice(1)}</li>` : canHover ? "Move over the coffee to stir it" : "Drag to stir the coffee";
        const [x, y] = cafe.onScreen(shown ?? "cup");
        if (hint && narrow.matches && y - tag.offsetHeight - 20 < find(".hero .actions").getBoundingClientRect().bottom) tag.style.opacity = 0;
        const left = gsap.utils.clamp(6, root.clientWidth - tag.offsetWidth - 6, x - tag.offsetWidth / 2);
        tag.style.transform = `translate(${left}px, ${y - tag.offsetHeight - 14}px)`;
    }

    let looked = null; // the pointer and part for which the cursor was chosen
    function frame(time) {
        let touch = null;
        jug.visible = false;
        if (pointer) {
            const target = cafe.aim(pointer.x, pointer.y);
            const { coffee, ground } = target;
            if (coffee) {
                if (last && last.distanceTo(coffee.uv) > 0.002) stirred += 1;
                surface.stroke(last ?? coffee.uv, coffee.uv, press?.pouring ? 0.9 : 0);
                last = coffee.uv.clone();
                jug.position.copy(coffee.at);
                jug.visible = Boolean(press?.pouring);
            } else {
                last = null;
                touch = ground;
            }
            if (looked?.pointer !== pointer || looked.part !== part || press) {
                looked = { pointer, part };
                const pressable = !coffee && ((part === 4 && target.machine()) || (part === 2 && target.item()));
                canvas.style.cursor = coffee ? "crosshair" : press?.moved ? "grabbing" : pressable ? "pointer" : "grab";
            }
        }
        cafe.draw(time, touch);
        label();
        if (surface.heal === 1 && !calm && !making?.isActive()) surface.heal = SLOWLY;
    }

    root.classList.add("ready"); // the counter appears

    // Draw only while the counter is on the screen.
    let onScreen = true;
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; }).observe(find("#story"));
    new ResizeObserver(cafe.resize).observe(find("#stage"));
    gsap.ticker.add((time) => { if (onScreen) frame(time); });
}

async function open() {
    root.classList.add("live");
    tellStory(await buildCafe(document.querySelector("#cafe"), { calm, narrow }));
}
open().catch((error) => {
    // No WebGL, or a file is missing: show the plain page.
    root.classList.remove("live");
    delete root.dataset.part;
    console.info("The 3D counter is not available:", error.message);
});
