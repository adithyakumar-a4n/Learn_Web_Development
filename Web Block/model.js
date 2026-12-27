// Builds the 3D models of this course with Three.js: an architect's model in daylight for the lessons,
// and the same world at night, made of glass and light, for the walkthrough (night: true).
// A scene is a plain description: things, links between them, and boards that they stand on.
// createFlow (course.js) and walkthrough.js decide what happens in it.

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const blend = (from, to, amount) => from + (to - from) * amount;
const chance = (seed) => { const n = Math.sin(seed * 127.1) * 43758.5453; return n - Math.floor(n); };
const SANS = "Overpass, 'Segoe UI', system-ui, sans-serif";
const MONO = "Consolas, Menlo, monospace";

// A texture that is drawn with the normal drawing tools of the browser
function paint(width, height, drawing) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    drawing(canvas.getContext("2d"), width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
}

function grain(base, dark, seed) {
    return paint(1024, 512, (pen, w, h) => {
        pen.fillStyle = base;
        pen.fillRect(0, 0, w, h);
        for (let i = 0; i < 800; i += 1) {
            const y = chance(seed + i) * h;
            pen.strokeStyle = dark;
            pen.globalAlpha = 0.02 + chance(i) * 0.08;
            pen.lineWidth = 0.6 + chance(i * 5) * 2;
            pen.beginPath();
            for (let x = 0; x <= w; x += 32) pen.lineTo(x, y + Math.sin(x / 150 + y / 60) * (3 + chance(seed + i * 3) * 7));
            pen.stroke();
        }
    });
}

// ---------------------------------------------------------------- What the screens show

function drawScreen(pen, W, H, content) {
    const write = (text, x, y, size, color = "#10262b", weight = 600, align = "left", font = SANS) => {
        pen.font = `${weight} ${size}px ${font}`;
        pen.fillStyle = color;
        pen.textAlign = align;
        pen.fillText(text, x, y);
    };
    const box = (x, y, w, h, r, color) => {
        pen.fillStyle = color;
        pen.beginPath();
        pen.roundRect(x, y, w, h, r);
        pen.fill();
    };
    const fill = (color, y = 0) => { pen.fillStyle = color; pen.fillRect(0, y, W, H - y); };
    const { kind = "page", address = "", secure = false, body = "blank", lines = [], tone = "#10262b" } = content;

    pen.reset();
    fill("#fff");

    if (kind === "text") {
        fill(content.paper ?? "#fff");
        const size = content.size ?? Math.min(W / 17, H / (lines.length + 2.5));
        lines.forEach((line, i) => write(line, W * 0.06, size * (1.7 + i * 1.45), size, line.startsWith("#") ? "#9a4a07" : tone, 600, "left", MONO));
        return;
    }
    if (kind === "phone") {
        fill(content.color ?? "#f4f7f7");
        write(content.title ?? "", W / 2, H * 0.17, W * 0.13, content.ink ?? "#10262b", 700, "center");
        if (content.photo) { drawPhoto(pen, W * 0.08, H * 0.26, W * 0.84, H * 0.42, content.photo); }
        if (content.wave) {
            for (let i = 0; i < 9; i += 1) {
                const high = H * (0.04 + chance(i + 3) * 0.2);
                box(W * (0.14 + i * 0.083), H * 0.47 - high / 2, W * 0.045, high, 12, "#fff");
            }
            box(W * 0.36, H * 0.76, W * 0.28, W * 0.28, W, "#c92a2a");
        }
        if (content.note) write(content.note, W / 2, H * 0.8, W * 0.1, content.ink ?? "#48605f", 600, "center");
        if (content.page) {
            box(W * 0.08, H * 0.07, W * 0.84, H * 0.055, 40, "#dde6e6");
            write(content.page, W / 2, H * 0.109, W * 0.075, "#10262b", 600, "center");
        }
        return;
    }

    // The screen of somebody who listens. lines: [text, color]
    if (kind === "spy") {
        fill("#16090c");
        box(0, 0, W, 130, 0, "#8f1d1d");
        write(content.title, 60, 88, 60, "#fff", 700);
        lines.forEach(([text, color = "#ffd9d4"], i) => write(text, 60, 235 + i * 92, 62, color, 600, "left", MONO));
        return;
    }

    // A browser. The page starts below its bar.
    const pages = {
        blank() {},
        cache() {
            write("Saved on this computer", 70, 240, 66, "#10262b", 700);
            [["Page /menu", "not found"], ["Address of cafe.example", "not known"]].forEach(([name, value], i) => {
                pen.fillStyle = "#c8d5d5";
                pen.fillRect(70, 300 + i * 130, W - 140, 3);
                write(name, 70, 390 + i * 130, 54, "#10262b", 500);
                write(value, W - 70, 390 + i * 130, 54, "#a8500a", 700, "right");
            });
        },
        bytes() {
            for (let row = 0; row < 8; row += 1) {
                write([..."abcdefghijkl"].map((_, i) => Math.floor(chance(row * 13 + i) * 200 + 32).toString(16).padStart(2, "0")).join(" "), 80, 210 + row * 74, 48, "#6b8080", 500, "left", MONO);
            }
        },
        tree() { drawTree(false); },
        rules() { drawTree(true); },
        plain() {
            write("Menu", 60, 250, 92, "#111", 700, "left", "Georgia, serif");
            write("Latte: ₹160", 60, 350, 52, "#111", 400, "left", "Georgia, serif");
            write("A latte", 60, 440, 52, "#111", 400, "left", "Georgia, serif");
        },
        layout() {
            pen.setLineDash([22, 14]);
            pen.lineWidth = 6;
            pen.strokeStyle = "#00756b";
            pen.strokeRect(40, 160, W - 80, H - 200);
            for (const [x, y, w, h, name] of [[80, 200, W - 160, 150, "h1  1120 × 150"], [80, 390, W - 160, 110, "p  1120 × 110"], [80, 540, 380, 170, "button  380 × 170"]]) {
                pen.strokeRect(x, y, w, h);
                write(name, x + 30, y + h / 2 + 16, 44, "#00756b", 600, "left", MONO);
            }
            pen.setLineDash([]);
        },
        painted(text = "Latte: 160") {
            box(80, 190, W - 160, 160, 0, "#5b3420");
            write("Menu", 120, 302, 96, "#fff", 700);
            write(text, 80, 460, 60, "#10262b", 500);
            box(80, 540, 330, 130, 18, "#00756b");
            write("Order", 245, 626, 58, "#fff", 700, "center");
        },
        ordered() { pages.painted("Latte: ordered!"); },
        styled(photo = false) {
            fill("#f3ebdf", 120);
            pen.fillStyle = "#4a2d1c";
            pen.fillRect(0, 120, W, 150);
            write("Menu", 70, 226, 88, "#fff", 700);
            box(70, 330, 500, 390, 20, "#fff");
            write("Latte", 115, 440, 76, "#2b1a10", 700);
            write("Espresso with steamed milk", 115, 505, 32, "#5f5650", 400);
            write("₹160", 115, 665, 80, "#a8500a", 700);
            if (photo) drawPhoto(pen, 640, 330, 570, 390, "latte", 20);
            else box(640, 330, 570, 390, 20, "#d6c7b2");
        },
        photo() { pages.styled(true); },
        welcome() {
            pages.styled(true);
            write("Welcome back!", W - 70, 216, 56, "#ffe2b8", 700, "right");
        },
        problem() {
            write(content.title, 70, 330, 104, "#b42318", 800);
            write(content.note, 70, 440, 58, "#10262b", 500);
            box(70, 540, 330, 110, 12, "#00756b");
            write("Try again", 235, 613, 54, "#fff", 700, "center");
        },
        letter() {
            fill("#f4f7f7", 0);
            write("From: Café Example", 70, 130, 56, "#10262b", 700);
            write("news@cafe-example.test", 70, 205, 48, "#48605f", 500);
            box(70, 250, W - 140, 460, 16, "#fff");
            write("Your free latte is waiting!", 115, 370, 76, "#5b3420", 800);
            write("Only today. Log in to get it.", 115, 460, 52, "#10262b", 500);
            box(115, 530, 420, 120, 12, "#b4540a");
            write("Get my latte", 325, 608, 58, "#fff", 700, "center");
        },
        warning() {
            fill("#fdecea", 120);
            pen.fillStyle = "#b42318";
            pen.beginPath();
            pen.moveTo(170, 200);
            pen.lineTo(270, 375);
            pen.lineTo(70, 375);
            pen.fill();
            write("!", 170, 355, 120, "#fff", 800, "center");
            write("Not private", 320, 330, 108, "#b42318", 800);
            write("This may not be cafe.example.", 70, 490, 62, "#10262b", 600);
            write("Its certificate is not trusted.", 70, 575, 62, "#10262b", 600);
            box(70, 640, 330, 110, 12, "#00756b");
            write("Go back", 235, 713, 54, "#fff", 700, "center");
        },
        hours() {
            write("Opening hours", 70, 260, 84, "#10262b", 700);
            write("Every day, 8 to 20", 70, 360, 54, "#48605f", 500);
        },
        orders() {
            write("Your orders", 70, 250, 84, "#10262b", 700);
            [["Latte", "₹160"], ["Espresso", "₹120"], ["Together", "₹280"]].forEach(([name, price], i) => {
                pen.fillStyle = "#c8d5d5";
                pen.fillRect(70, 300 + i * 125, W - 140, 3);
                write(name, 70, 385 + i * 125, 56, "#10262b", i === 2 ? 700 : 500);
                write(price, W - 70, 385 + i * 125, 56, "#a8500a", 700, "right");
            });
        },
        login() {
            write("Log in", 70, 250, 84, "#10262b", 700);
            for (const [i, text] of ["me", "•••••••"].entries()) {
                box(70, 300 + i * 140, 720, 108, 12, "#e4ebec");
                write(text, 105, 372 + i * 140, 52);
            }
            box(70, 595, 330, 112, 12, "#00756b");
            write("Log in", 235, 669, 52, "#fff", 700, "center");
        },
        logo() {
            drawPhoto(pen, 390, 200, 500, 500, "latte", 250);
        },
        missing() {
            write("404", W / 2, 440, 230, "#10262b", 800, "center");
            write("Page not found", W / 2, 540, 60, "#48605f", 500, "center");
        },
        broken() {
            write("500", W / 2, 440, 230, "#b42318", 800, "center");
            write("Something went wrong", W / 2, 540, 60, "#48605f", 500, "center");
        },
        thanks() {
            write("Thank you!", W / 2, 420, 130, "#00756b", 800, "center");
            write("Your order is saved.", W / 2, 520, 60, "#48605f", 500, "center");
        },
        mail() {
            write("New message", 70, 230, 66, "#10262b", 700);
            write("To: friend@mail.example", 70, 330, 48, "#48605f", 500);
            write("Coffee at four?", 70, 430, 58, "#10262b", 500);
            box(70, 590, 280, 112, 12, "#00756b");
            write("Send", 210, 664, 52, "#fff", 700, "center");
        },
        call() {
            fill("#0e4a4e", 0);
            write("Calling a friend", W / 2, 200, 78, "#fff", 700, "center");
            for (let i = 0; i < 21; i += 1) {
                const high = 40 + chance(i + 2) * 260;
                box(250 + i * 38, 450 - high / 2, 20, high, 10, "#fff");
            }
        },
        folder() {
            write("my-site", 70, 230, 70, "#10262b", 700);
            ["index.html", "style.css", "latte.jpg"].forEach((name, i) => {
                box(70, 290 + i * 135, 78, 96, 8, ["#00756b", "#a8500a", "#5b6f7a"][i]);
                write(name, 185, 358 + i * 135, 56, "#10262b", 500);
            });
        },
        push() {
            fill("#10262b", 0);
            write("> git push", 70, 170, 66, "#fff", 600, "left", MONO);
            write("3 files sent", 70, 280, 58, "#7fe0d2", 500, "left", MONO);
        },
    };
    function drawTree(rules) {
        const node = (text, x, y, color = "#d3ece8", ink = "#10262b") => {
            box(x - 120, y - 44, 240, 88, 14, color);
            write(text, x, y + 17, 50, ink, 600, "center", MONO);
        };
        pen.strokeStyle = "#7b9090";
        pen.lineWidth = 6;
        pen.stroke(new Path2D("M640 240V340M250 420V340H1030V420M640 340V420"));
        node("body", 640, 225);
        for (const [text, x] of [["h1", 250], ["p", 640], ["button", 1030]]) node(text, x, 440);
        if (!rules) return;
        pen.strokeStyle = "#a8500a";
        pen.stroke(new Path2D("M250 484V580M1030 484V580"));
        node("brown", 250, 620, "#5b3420", "#fff");
        node("green", 1030, 620, "#00756b", "#fff");
    }

    pages[body]();
    if (["call", "push", "letter"].includes(body)) return;
    pen.fillStyle = "#d5dfe0";
    pen.fillRect(0, 0, W, 120);
    for (let i = 0; i < 3; i += 1) box(34 + i * 44, 46, 28, 28, 14, "#93a5a6");
    if (body === "mail" || body === "folder") return;
    box(190, 24, 1050, 74, 37, "#fff");
    if (secure) {
        box(222, 56, 30, 25, 5, "#00756b");
        pen.strokeStyle = "#00756b";
        pen.lineWidth = 6;
        pen.beginPath();
        pen.arc(237, 55, 10, Math.PI, 0);
        pen.stroke();
    }
    write(address, secure ? 272 : 226, 77, 46, "#10262b", 500);
}

// Two pictures: a latte from above, and hills at sunset
function drawPhoto(pen, x, y, w, h, name, round = 0) {
    pen.save();
    pen.beginPath();
    pen.roundRect(x, y, w, h, round);
    pen.clip();
    const sky = pen.createLinearGradient(x, y, x, y + h);
    if (name === "latte") {
        sky.addColorStop(0, "#a87749");
        sky.addColorStop(1, "#6d4527");
        pen.fillStyle = sky;
        pen.fillRect(x, y, w, h);
        const [cx, cy, r] = [x + w / 2, y + h / 2, Math.min(w, h) * 0.3];
        const disc = (radius, inner, outer) => {
            const shade = pen.createRadialGradient(cx - radius * 0.35, cy - radius * 0.4, radius * 0.1, cx, cy, radius);
            shade.addColorStop(0, inner);
            shade.addColorStop(1, outer);
            pen.fillStyle = shade;
            pen.beginPath();
            pen.arc(cx, cy, radius, 0, 7);
            pen.fill();
        };
        disc(r * 1.45, "#fff", "#d9d2c7");
        disc(r * 1.06, "#fff", "#c9c1b4");
        disc(r * 0.95, "#a5683a", "#5a3015");
        pen.translate(cx, cy);
        pen.fillStyle = "#f6e8cf";
        for (let i = 0; i < 6; i += 1) {
            const wide = r * (0.62 - Math.abs(i - 2) * 0.1);
            const top = r * (0.42 - i * 0.2);
            pen.beginPath();
            pen.moveTo(-wide, top - r * 0.2);
            pen.quadraticCurveTo(0, top + r * 0.26, wide, top - r * 0.2);
            pen.quadraticCurveTo(0, top + r * 0.08, -wide, top - r * 0.2);
            pen.fill();
        }
    } else {
        sky.addColorStop(0, "#3e7f9a");
        sky.addColorStop(0.55, "#f2c48a");
        sky.addColorStop(1, "#f7dfb5");
        pen.fillStyle = sky;
        pen.fillRect(x, y, w, h);
        pen.fillStyle = "#fff4d6";
        pen.beginPath();
        pen.arc(x + w * 0.68, y + h * 0.4, h * 0.1, 0, 7);
        pen.fill();
        for (const [color, base, wave, shift] of [["#5f8f8a", 0.58, 0.1, 0], ["#2f6b66", 0.7, 0.09, 2], ["#174846", 0.84, 0.06, 4]]) {
            pen.fillStyle = color;
            pen.beginPath();
            pen.moveTo(x, y + h);
            for (let i = 0; i <= 40; i += 1) pen.lineTo(x + w * i / 40, y + h * (base + Math.sin(i / 6 + shift) * wave));
            pen.lineTo(x + w, y + h);
            pen.fill();
        }
    }
    pen.restore();
}

// ---------------------------------------------------------------- Materials and things

function createKit(renderer) {
    const look = (color, roughness = 0.6, metalness = 0, more = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...more });
    const oakGrain = grain("#cfa876", "#6b431c", 11);
    const walnutGrain = grain("#7a4d30", "#24110a", 29);
    const M = {
        white: look("#f6f6f2", 0.82),
        board: look("#eceeea", 0.85),
        stone: look("#bcc8ca", 0.7),
        oak: look("#ffffff", 0.55, 0, { map: oakGrain, clearcoat: 0.15, clearcoatRoughness: 0.6 }),
        walnut: look("#ffffff", 0.45, 0, { map: walnutGrain, clearcoat: 0.3, clearcoatRoughness: 0.4 }),
        aluminium: look("#c3c9cd", 0.33, 1),
        dark: look("#2a3337", 0.42, 0.35),
        black: look("#14191b", 0.5, 0.1),
        brass: look("#c79a4b", 0.28, 1),
        porcelain: look("#f7f4ee", 0.16, 0, { clearcoat: 1, clearcoatRoughness: 0.08 }),
        teal: look("#00857a", 0.45, 0, { clearcoat: 0.4 }),
        amber: look("#d9730d", 0.45, 0, { clearcoat: 0.4 }),
        paper: look("#fbfaf5", 0.9, 0, { side: THREE.DoubleSide }),
        glass: look("#d5eeee", 0.06, 0, { transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }),
        leaf: look("#7f9c78", 0.9),
        red: look("#b42318", 0.5),
        light: new THREE.MeshBasicMaterial({ color: "#7ff7e4", toneMapped: false }),
    };
    const block = (w, h, d, r = 0.03, steps = 3) => new THREE.RoundedBoxGeometry(w, h, d, steps, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
    const add = (parent, geometry, material, x = 0, y = 0, z = 0, shadow = true) => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        mesh.castShadow = mesh.receiveShadow = shadow;
        parent.add(mesh);
        return mesh;
    };
    const pole = (r, h, r2 = r) => new THREE.CylinderGeometry(r2, r, h, 24);
    const lathe = (points) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 56);
    // A flat print: text or a drawing on a surface
    const print = (parent, w, h, drawing, x, y, z, more = {}) => {
        const texture = paint(Math.round(256 * w / Math.max(w, h) * 4), Math.round(256 * h / Math.max(w, h) * 4), drawing);
        return add(parent, new THREE.PlaneGeometry(w, h), look("#fff", 0.8, 0, { map: texture, ...more }), x, y, z, false);
    };
    const text = (words, color, paper, weight = 700, scale = 0.62) => (pen, w, h) => {
        if (paper) { pen.fillStyle = paper; pen.fillRect(0, 0, w, h); }
        let size = h * scale;
        pen.font = `${weight} ${size}px ${SANS}`;
        size *= Math.min(1, w * 0.88 / pen.measureText(words).width);
        pen.font = `${weight} ${size}px ${SANS}`;
        pen.fillStyle = color;
        pen.textAlign = "center";
        pen.fillText(words, w / 2, h / 2 + size * 0.34);
    };
    function makeScreen(parent, w, h, W, H, x, y, z) {
        const texture = paint(W, H, () => {});
        const pen = texture.image.getContext("2d");
        const glass = new THREE.MeshPhysicalMaterial({ color: "#000", roughness: 0.25, emissive: "#fff", emissiveMap: texture, emissiveIntensity: 0.96, clearcoat: 0.3 });
        add(parent, new THREE.PlaneGeometry(w, h), glass, x, y, z, false);
        return (content) => { drawScreen(pen, W, H, content); texture.needsUpdate = true; };
    }

    // Every thing returns its half width, half depth and height, and what can change in it.
    const lamps = [];
    const lamp = (parent, x, y, z, color = "#2ff0c8", size = 0.024) => lamps.push({ parent, x, y, z, color, size });
    const rackFront = paint(256, 576, (pen, w) => {
        pen.fillStyle = "#101517";
        pen.fillRect(0, 0, w, 576);
        for (let i = 0; i < 12; i += 1) {
            const y = i * 48;
            pen.fillStyle = "#465359";
            pen.fillRect(4, y + 2, w - 8, 43);
            pen.fillStyle = "#1c2427";
            for (let x = 0; x < 22; x += 1) for (let k = 0; k < 3; k += 1) pen.fillRect(14 + x * 7, y + 11 + k * 9, 4, 5);
        }
    });
    const diskFront = paint(256, 240, (pen, w) => {
        pen.fillStyle = "#101517";
        pen.fillRect(0, 0, w, 240);
        for (let i = 0; i < 5; i += 1) {
            for (let x = 0; x < 6; x += 1) {
                pen.fillStyle = "#5d6b72";
                pen.fillRect(10 + x * 40, i * 48 + 6, 36, 36);
                pen.fillStyle = "#222b2f";
                for (let k = 0; k < 4; k += 1) pen.fillRect(15 + x * 40, i * 48 + 11 + k * 5, 26, 2);
            }
        }
    });
    const portFront = paint(512, 128, (pen) => {
        pen.fillStyle = "#1d2528";
        pen.fillRect(0, 0, 512, 128);
        for (let i = 0; i < 16; i += 1) {
            for (const y of [22, 72]) {
                pen.fillStyle = "#070a0b";
                pen.fillRect(18 + i * 30, y, 22, 32);
                pen.fillStyle = "#b99a55";
                pen.fillRect(22 + i * 30, y + 3, 14, 5);
            }
        }
    });
    const rackMaterial = look("#fff", 0.5, 0.3, { map: rackFront });
    const diskMaterial = look("#fff", 0.5, 0.3, { map: diskFront });

    const things = {
        laptop(group, { dark = false } = {}) {
            const metal = dark ? M.dark : M.aluminium;
            add(group, block(3.1, 0.09, 2.1, 0.045, 5), metal, 0, 0.05, 0);
            add(group, block(2.74, 0.02, 0.98, 0.01), look("#2b3235", 0.7, 0.2), 0, 0.09, -0.35);
            add(group, block(1.05, 0.012, 0.66, 0.006), look(dark ? "#30393d" : "#b4bbc0", 0.3, 0.9), 0, 0.096, 0.62);
            const keys = new THREE.InstancedMesh(block(0.163, 0.03, 0.155, 0.02, 2), look("#171c1e", 0.6), 80);
            const place = new THREE.Object3D();
            let i = 0;
            for (let row = 0; row < 5; row += 1) {
                for (let column = 0; column < 14; column += 1) {
                    place.position.set(-1.235 + column * 0.19, 0.108, -0.72 + row * 0.186);
                    place.scale.set(1, 1, 1);
                    if (row === 4 && column > 3 && column < 10) {
                        if (column !== 4) continue;
                        place.position.x += 0.475;
                        place.scale.x = 6.7;
                    }
                    place.updateMatrix();
                    keys.setMatrixAt(i, place.matrix);
                    i += 1;
                }
            }
            keys.count = i;
            group.add(keys);
            const lid = new THREE.Group();
            lid.position.set(0, 0.09, -1.02);
            lid.rotation.x = -0.24;
            group.add(lid);
            add(lid, block(3.1, 2.02, 0.07, 0.035, 5), metal, 0, 1.02, -0.02);
            add(lid, block(3.0, 1.92, 0.02, 0.01), M.black, 0, 1.03, 0.018);
            return { size: [1.55, 1.05], port: 0.08, high: 2.1, tip: -1.5, show: makeScreen(lid, 2.84, 1.775, 1280, 800, 0, 1.05, 0.031) };
        },
        phone(group) {
            // It leans on a small stand, like a phone on a desk.
            add(group, block(0.9, 0.08, 0.7, 0.03), M.oak, 0, 0.04, -0.1);
            const body = new THREE.Group();
            body.position.set(0, 0.08, 0.05);
            body.rotation.x = -0.24;
            group.add(body);
            add(body, block(1.06, 2.1, 0.1, 0.05, 5), M.dark, 0, 1.05, 0);
            return { size: [0.55, 0.45], port: 0.06, high: 2.1, show: makeScreen(body, 0.96, 1.98, 600, 1238, 0, 1.05, 0.052) };
        },
        wifi(group) {
            add(group, block(0.95, 0.16, 0.6, 0.06, 5), M.dark, 0, 0.09, 0);
            for (const x of [-0.38, -0.13, 0.13, 0.38]) add(group, pole(0.028, 0.62, 0.018), M.black, x, 0.41, -0.24).rotation.set(-0.12, 0, -x * 0.5);
            for (let i = 0; i < 4; i += 1) lamp(group, -0.2 + i * 0.13, 0.1, 0.303);
            return { size: [0.48, 0.3], port: 0.09, high: 0.75 };
        },
        router(group) {
            add(group, block(1.14, 0.36, 0.76, 0.03), M.dark, 0, 0.18, 0);
            add(group, new THREE.PlaneGeometry(1.06, 0.24), look("#fff", 0.55, 0.1, { map: portFront }), 0, 0.18, 0.383, false);
            for (let i = 0; i < 6; i += 1) add(group, block(0.8, 0.012, 0.03, 0.005, 1), M.black, 0, 0.362, -0.25 + i * 0.1, false);
            for (let i = 0; i < 8; i += 1) lamp(group, -0.46 + i * 0.13, 0.325, 0.385, i % 5 === 4 ? "#ffa62b" : "#2ff0c8", 0.02);
            return { size: [0.57, 0.38], port: 0.14, high: 0.4 };
        },
        server(group, { racks = 1, strips = false } = {}) {
            for (let n = 0; n < racks; n += 1) {
                const x = (n - (racks - 1) / 2) * 1.06;
                add(group, block(1, 2.2, 0.95, 0.03), M.dark, x, 1.1, 0);
                add(group, new THREE.PlaneGeometry(0.88, 2.06), rackMaterial, x, 1.1, 0.478, false);
                if (strips) for (const side of [-0.47, 0.47]) add(group, block(0.012, 2.06, 0.012, 0.004, 1), M.light, x + side, 1.1, 0.482, false);
                for (let row = 0; row < 12; row += 1) {
                    for (let k = 0; k < 2; k += 1) lamp(group, x + 0.25 + k * 0.08, 2.04 - row * 0.1717, 0.485, chance(row + n * 9 + k) > 0.82 ? "#ffa62b" : "#2ff0c8", 0.022);
                }
            }
            return { size: [racks * 0.53, 0.48], port: 0.12, high: 2.2 };
        },
        database(group, { strips = false } = {}) {
            // Three stacked discs, as in every diagram, but made of drives
            for (let i = 0; i < 3; i += 1) {
                add(group, pole(0.78, 0.4), M.dark, 0, 0.24 + i * 0.47, 0);
                add(group, pole(0.8, 0.05), M.aluminium, 0, 0.03 + i * 0.47, 0);
                for (let k = 0; k < 9; k += 1) {
                    const turn = -1.2 + k * 0.3;
                    lamp(group, Math.sin(turn) * 0.785, 0.25 + i * 0.47, Math.cos(turn) * 0.785, "#7cc4ff", 0.022);
                }
            }
            if (strips) for (const y of [0.055, 0.525, 0.995, 1.465]) add(group, new THREE.TorusGeometry(0.805, 0.009, 8, 72), M.light, 0, y, 0, false).rotation.x = Math.PI / 2;
            add(group, pole(0.8, 0.05), M.aluminium, 0, 1.44, 0);
            group.scale.setScalar(0.8);
            return { size: [0.64, 0.64], port: 0.12, high: 1.2 };
        },
        cabinet(group, { cards = [".com", ".org", ".example", ".in"], open = 0, columns = 2 } = {}) {
            // A card catalogue: this is how libraries found things before computers.
            const rows = Math.ceil(cards.length / columns);
            const w = columns * 0.52 + 0.12;
            const h = rows * 0.42 + 0.12;
            add(group, block(w + 0.1, 0.1, 0.86, 0.02), M.walnut, 0, 0.05, 0);
            add(group, block(w, h, 0.72, 0.02), M.walnut, 0, 0.1 + h / 2, -0.03);
            add(group, block(w + 0.12, 0.07, 0.86, 0.025), M.walnut, 0, 0.13 + h, 0);
            let drawer = null;
            cards.forEach((name, i) => {
                const box = new THREE.Group();
                box.position.set((i % columns - (columns - 1) / 2) * 0.52, 0.1 + h - 0.27 - Math.floor(i / columns) * 0.42, 0.33);
                group.add(box);
                add(box, block(0.48, 0.38, 0.05, 0.015), M.oak, 0, 0, 0.02);
                print(box, 0.36, 0.15, text(name, "#10262b", "#fffdf6"), 0, 0.06, 0.047);
                add(box, new THREE.SphereGeometry(0.03, 20, 14), M.brass, 0, -0.1, 0.065);
                if (i !== open) return;
                drawer = box;
                add(box, block(0.42, 0.04, 0.5, 0.01), M.oak, 0, -0.16, -0.24);
                for (let k = 0; k < 9; k += 1) add(box, new THREE.BoxGeometry(0.38, 0.22 + chance(k) * 0.04, 0.01), M.paper, 0, -0.02, -0.06 - k * 0.045);
            });
            return { size: [w / 2, 0.4], port: 0.1, high: h + 0.15, open: (part) => { drawer.position.z = 0.33 + part * 0.42; } };
        },
        // The things of the night model
        node(group) {
            add(group, new THREE.CylinderGeometry(0.4, 0.46, 0.16, 6), M.dark, 0, 0.08, 0);
            add(group, new THREE.CylinderGeometry(0.33, 0.36, 0.1, 6), M.black, 0, 0.21, 0);
            add(group, new THREE.TorusGeometry(0.2, 0.012, 8, 40), M.light, 0, 0.265, 0, false).rotation.x = Math.PI / 2;
            add(group, pole(0.05, 0.03), M.light, 0, 0.265, 0, false);
            for (let i = 0; i < 5; i += 1) lamp(group, -0.16 + i * 0.08, 0.1, 0.385, i === 3 ? "#ffb35c" : "#5ff5de", 0.014);
            return { size: [0.42, 0.38], port: 0.05, high: 0.3 };
        },
        beacon(group) {
            add(group, pole(0.34, 0.1), M.dark, 0, 0.05, 0);
            add(group, new THREE.TorusGeometry(0.27, 0.01, 8, 48), M.light, 0, 0.105, 0, false).rotation.x = Math.PI / 2;
            add(group, pole(0.03, 0.5, 0.018), M.aluminium, 0, 0.33, 0);
            add(group, new THREE.SphereGeometry(0.045, 20, 14), M.light, 0, 0.6, 0, false);
            return { size: [0.34, 0.34], port: 0.05, high: 0.7 };
        },
        directory(group, { cards = [], open = 0, columns = 3 } = {}) {
            // A wall of names. The one that is asked for slides out.
            const rows = Math.ceil(cards.length / columns);
            const w = columns * 0.56 + 0.1;
            add(group, block(w + 0.2, 0.1, 0.62, 0.03), M.dark, 0, 0.05, 0);
            add(group, block(w, rows * 0.36 + 0.12, 0.12, 0.03), M.black, 0, 0.16 + rows * 0.18, -0.08);
            let chosen = null;
            cards.forEach((name, i) => {
                const face = paint(280, 160, (pen, W, H) => {
                    pen.fillStyle = i === open ? "#0d5a55" : "#12313b";
                    pen.fillRect(0, 0, W, H);
                    pen.fillStyle = i === open ? "#ffffff" : "#8fe9dc";
                    pen.font = `700 ${name.length > 5 ? 52 : 66}px ${SANS}`;
                    pen.textAlign = "center";
                    pen.fillText(name, W / 2, H / 2 + 22);
                });
                const plate = add(group, block(0.52, 0.32, 0.05, 0.02), M.dark, (i % columns - (columns - 1) / 2) * 0.56, 0.16 + (rows - Math.floor(i / columns) - 0.5) * 0.36 + 0.06, 0.01);
                add(plate, new THREE.PlaneGeometry(0.5, 0.29), new THREE.MeshBasicMaterial({ map: face, toneMapped: false }), 0, 0, 0.027, false);
                if (i === open) chosen = plate;
            });
            return { size: [w / 2 + 0.1, 0.31], port: 0.05, high: rows * 0.36 + 0.3, open: (part) => { chosen.position.z = 0.01 + part * 0.3; } };
        },
        jar(group) {
            const cream = look("#f3e3c8", 0.55, 0, { emissive: "#f3e3c8", emissiveIntensity: 0.12 });
            const copper = look("#c8703f", 0.4, 0.3, { emissive: "#c8703f", emissiveIntensity: 0.15 });
            add(group, lathe([[0, 0], [0.5, 0], [0.54, 0.03], [0.5, 0.06], [0, 0.06]]), copper);
            // Round glass with a shoulder and a lip
            add(group, lathe([[0.46, 0.06], [0.55, 0.14], [0.58, 0.3], [0.58, 0.72], [0.54, 0.88], [0.44, 0.98], [0.42, 1.04], [0.46, 1.07]]), M.glass, 0, 0, 0, false);
            add(group, lathe([[0, 1.08], [0.47, 1.08], [0.49, 1.11], [0.47, 1.16], [0.3, 1.23], [0.1, 1.26], [0, 1.26]]), cream);
            add(group, new THREE.TorusGeometry(0.475, 0.022, 12, 56), copper, 0, 1.08, 0).rotation.x = Math.PI / 2;
            add(group, new THREE.SphereGeometry(0.09, 24, 16), copper, 0, 1.32, 0);
            const inside = new THREE.Group();
            group.add(inside);
            const dough = look("#cf9350", 0.85, 0, { emissive: "#cf9350", emissiveIntensity: 0.22 });
            const chocolate = look("#4a2614", 0.5);
            const shape = lathe([[0, 0], [0.25, 0], [0.3, 0.035], [0.28, 0.075], [0.16, 0.095], [0, 0.1]]);
            const chip = new THREE.SphereGeometry(0.034, 10, 8);
            // Two cookies lie on the ground, the others lean against each other.
            const places = [[-0.17, 0.08, 0.08, 0, 0], [0.2, 0.09, -0.04, 0.05, 0.1], [-0.1, 0.19, -0.1, 0.35, 0.15], [0.12, 0.24, 0.05, 0.5, -0.3], [-0.06, 0.42, -0.08, 0.75, 0.25], [0.14, 0.52, -0.16, 0.95, -0.15]];
            places.forEach(([x, y, z, lean, side], n) => {
                const cookie = new THREE.Group();
                add(cookie, shape, dough);
                for (let i = 0; i < 7; i += 1) {
                    const angle = i * 2.4 + n;
                    const far = i ? 0.09 + (i % 3) * 0.055 : 0;
                    add(cookie, chip, chocolate, Math.cos(angle) * far, 0.088 - far * 0.06, Math.sin(angle) * far, false);
                }
                cookie.position.set(x, y, z);
                cookie.rotation.set(lean, n, side);
                inside.add(cookie);
            });
            // The tag on the front leans back a little, so that it can be read from above.
            const tag = print(inside, 0.66, 0.27, text("k7x2", "#10262b", "#fff3dc"), 0, 0.3, 0.64, { emissive: "#fff3dc", emissiveIntensity: 0.12 });
            tag.rotation.x = -0.32;
            return { size: [0.58, 0.58], port: 0.1, high: 1.4, inside };
        },
        // Saved files stand in a small rack.
        store(group) {
            add(group, block(1.5, 0.14, 0.9, 0.04), M.dark, 0, 0.07, 0);
            add(group, block(1.5, 0.5, 0.06, 0.02), M.dark, 0, 0.3, -0.4);
            for (let i = 0; i < 4; i += 1) lamp(group, -0.6 + i * 0.12, 0.08, 0.455);
            const inside = new THREE.Group();
            group.add(inside);
            [["css", "#b4540a"], ["jpg", "#00756b"]].forEach(([name, color], i) => {
                const sheet = print(inside, 0.6, 0.72, text(name, "#fff", color, 700, 0.4), (i - 0.5) * 0.7, 0.52, 0.05, { side: THREE.DoubleSide });
                sheet.rotation.x = -0.2;
            });
            return { size: [0.75, 0.45], port: 0.1, high: 0.9, inside };
        },
        shelf(group) {
            add(group, block(1.9, 1.3, 0.05, 0.01), M.oak, 0, 0.65, -0.32);
            for (const x of [-0.95, 0.95]) add(group, block(0.06, 1.3, 0.7, 0.01), M.oak, x, 0.65, 0);
            for (const y of [0.04, 0.67, 1.3]) add(group, block(1.96, 0.06, 0.7, 0.01), M.oak, 0, y, 0);
            const inside = new THREE.Group();
            group.add(inside);
            [["html", -0.55, 0.07], ["css", 0, 0.07], ["png", 0.55, 0.07], ["logo", -0.3, 0.7]].forEach(([name, x, y], i) => {
                add(inside, block(0.46, 0.44, 0.44, 0.02), [M.teal, M.amber, M.stone, M.porcelain][i], x, y + 0.22, 0.02);
                print(inside, 0.4, 0.22, text(name, i > 1 ? "#10262b" : "#fff"), x, y + 0.22, 0.246, { transparent: true });
            });
            return { size: [0.98, 0.36], port: 0.1, high: 1.35, inside };
        },
        note(group, { words = "" } = {}) {
            add(group, block(1.7, 0.08, 0.4, 0.02), M.oak, 0, 0.04, 0);
            const card = print(group, 1.55, 0.62, text(words, "#10262b", "#fffdf6"), 0, 0.38, 0.02, { side: THREE.DoubleSide });
            card.rotation.x = -0.18;
            return { size: [0.85, 0.2], port: 0.1, high: 0.7 };
        },
        page(group) {
            const sheet = add(group, block(0.62, 0.84, 0.02, 0.01), M.paper, 0, 0.42, 0);
            sheet.rotation.x = -0.12;
            for (let i = 0; i < 5; i += 1) add(sheet, new THREE.BoxGeometry(i === 0 ? 0.3 : 0.44, i === 0 ? 0.07 : 0.03, 0.004), i === 0 ? M.teal : M.stone, i === 0 ? -0.07 : 0, 0.27 - i * 0.12, 0.013, false);
            return { size: [0.31, 0.1], port: 0.1, high: 0.85 };
        },
        board(group) {
            add(group, block(2.5, 0.1, 0.5, 0.02), M.oak, 0, 0.05, 0);
            const back = new THREE.Group();
            back.position.y = 0.08;
            back.rotation.x = -0.1;
            group.add(back);
            add(back, block(2.4, 2.1, 0.06, 0.02), M.white, 0, 1.05, 0);
            return { size: [1.25, 0.25], port: 0.08, high: 2.2, show: makeScreen(back, 2.24, 1.94, 1000, 866, 0, 1.05, 0.032) };
        },
        padlock(group) {
            add(group, block(0.62, 0.5, 0.24, 0.06, 5), M.brass, 0, 0.27, 0);
            const bow = add(group, new THREE.TorusGeometry(0.2, 0.045, 14, 32, Math.PI), M.aluminium, 0, 0.52, 0);
            bow.scale.y = 1.25;
            add(group, pole(0.05, 0.02), M.black, 0, 0.3, 0.122).rotation.x = Math.PI / 2;
            return { size: [0.31, 0.12], port: 0.1, high: 0.8 };
        },
        cup(group) {
            add(group, lathe([[0, 0.02], [0.3, 0.02], [0.36, 0.035], [0.6, 0.085], [0.62, 0.1], [0.58, 0.1], [0.34, 0.06], [0, 0.055]]), M.porcelain);
            add(group, lathe([[0, 0.06], [0.2, 0.06], [0.21, 0.09], [0.31, 0.2], [0.375, 0.36], [0.39, 0.5], [0.375, 0.5], [0.355, 0.36], [0.29, 0.21], [0, 0.12]]), M.porcelain);
            add(group, new THREE.TorusGeometry(0.13, 0.03, 16, 32, Math.PI * 1.25), M.porcelain, 0.37, 0.31, 0).rotation.z = -Math.PI * 0.62;
            const coffee = paint(256, 256, (pen) => {
                pen.fillStyle = "#7c4826";
                pen.fillRect(0, 0, 256, 256);
                pen.strokeStyle = "#f4e3c6";
                pen.lineWidth = 12;
                pen.lineCap = pen.lineJoin = "round";
                pen.stroke(new Path2D("M92 92L52 128L92 164M164 92L204 128L164 164M144 76L112 180"));
            });
            add(group, new THREE.CircleGeometry(0.372, 48), look("#fff", 0.55, 0, { map: coffee, envMapIntensity: 0.25, emissive: "#fff", emissiveMap: coffee, emissiveIntensity: 0.22 }), 0, 0.455, 0, false).rotation.x = -Math.PI / 2;
            return { size: [0.62, 0.62], port: 0.1, high: 0.5 };
        },
        tree(group, { size = 1 } = {}) {
            add(group, pole(0.03 * size, 0.4 * size), M.oak, 0, 0.2 * size, 0);
            add(group, new THREE.SphereGeometry(0.26 * size, 20, 14), M.leaf, 0, 0.56 * size, 0);
            return { size: [0.2, 0.2], port: 0, high: 0.8 };
        },
    };

    // Houses made of card, only where free(x, z) says that there is space
    const facade = paint(128, 256, (pen, w, h) => {
        pen.fillStyle = "#fff";
        pen.fillRect(0, 0, w, h);
        pen.fillStyle = "#c4ced0";
        for (let x = 0; x < 4; x += 1) for (let y = 0; y < 8; y += 1) pen.fillRect((x + 0.26) * w / 4, (y + 0.24) * h / 8, w / 4 * 0.48, h / 8 * 0.52);
    });
    function city(parent, [x0, z0, w, d], free, y) {
        const walls = [M.white, look("#fff", 0.85, 0, { map: facade })];
        const plain = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), [walls[1], walls[1], walls[0], walls[0], walls[1], walls[1]], 260);
        const leaves = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 14, 10), M.leaf, 160);
        for (const mesh of [plain, leaves]) {
            mesh.castShadow = mesh.receiveShadow = true;
            mesh.count = 0;
            mesh.frustumCulled = false;
            parent.add(mesh);
        }
        const place = new THREE.Object3D();
        const tint = new THREE.Color();
        const put = (mesh, px, py, pz, sx, sy, sz, color) => {
            place.position.set(px, py, pz);
            place.scale.set(sx, sy, sz);
            place.updateMatrix();
            mesh.setMatrixAt(mesh.count, place.matrix);
            mesh.setColorAt(mesh.count, tint.set(color));
            mesh.count += 1;
        };
        const gap = 0.62;
        let seed = 3;
        for (let x = x0 - w / 2 + 0.42; x < x0 + w / 2 - 0.3; x += gap) {
            for (let z = z0 - d / 2 + 0.42; z < z0 + d / 2 - 0.3; z += gap) {
                seed += 1;
                const room = free(x, z);
                if (room < 0.32) continue;
                if (room < 0.5 || chance(seed) < 0.16) {
                    put(leaves, x + (chance(seed) - 0.5) * 0.2, y + 0.13, z, 1, 1.15, 1, ["#ffffff", "#dfe8d6", "#c9d8c4"][seed % 3]);
                    continue;
                }
                const back = 1 - (z - z0 + d / 2) / d; // Tall houses stand at the back, so that they hide nothing.
                const high = 0.22 + chance(seed + 0.4) * 0.35 + back * back * chance(seed + 0.8) * 1.5;
                put(plain, x, y + high / 2, z, 0.3 + chance(seed + 0.1) * 0.14, high, 0.3 + chance(seed + 0.2) * 0.14, chance(seed + 0.6) > 0.86 ? "#dcbd92" : "#ffffff");
            }
        }
    }
    // The city at night: a skyline that rises to one centre, with streets in rings
    function rings(parent, [x0, z0, radius], free) {
        // The floors and windows are calculated, so they have the same size on every building.
        const glass = look("#0d2430", 0.2, 0.5, { clearcoat: 0.7 });
        glass.onBeforeCompile = (shader) => {
            shader.vertexShader = shader.vertexShader
                .replace("#include <common>", "#include <common>\nvarying vec3 wall; varying vec3 house;")
                .replace("#include <begin_vertex>", `#include <begin_vertex>
                    vec3 big = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
                    wall = vec3((uv.x - 0.5) * big.x, uv.y * big.y, normal.y);
                    house = vec3(instanceMatrix[3].xz, big.x);`);
            shader.fragmentShader = shader.fragmentShader
                .replace("#include <common>", `#include <common>
                    varying vec3 wall; varying vec3 house;
                    float pick(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }`)
                .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
                    if (abs(wall.z) < 0.5) {
                        vec2 at = wall.xy / vec2(0.042, 0.062);
                        vec2 soft = fwidth(at);
                        vec2 cell = floor(at);
                        vec2 in_ = abs(fract(at) - 0.5);
                        vec2 shape = 1.0 - smoothstep(vec2(0.36, 0.22) - soft * 0.5, vec2(0.36, 0.22) + soft * 0.5, in_);
                        float seed = pick(floor(house.xy * 40.0));
                        // Whole floors are awake or asleep, and only a few windows differ.
                        float awake = step(0.62, pick(vec2(cell.y, seed * 91.0)));
                        float lit = mix(step(0.95, pick(cell + seed * 37.0)), step(0.2, pick(cell + seed * 17.0)), awake);
                        float near = 1.0 - smoothstep(0.7, 1.6, max(soft.x, soft.y));
                        float light = mix(mix(0.05, 0.6, awake) * 0.45, lit * shape.x * shape.y, near);
                        vec3 warm = mix(vec3(1.0, 0.72, 0.42), vec3(0.5, 0.93, 0.95), step(0.6, seed));
                        totalEmissiveRadiance += warm * light * 0.62;
                        // The glass is a little brighter near the street.
                        totalEmissiveRadiance += vec3(0.05, 0.24, 0.25) * exp(-wall.y * 4.5) * 0.28;
                    }`);
        };
        const kinds = [
            new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), glass, 700),
            new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 40), glass, 200),
        ];
        const edges = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: "#4fcfc0", toneMapped: false }), 1800);
        const hoops = new THREE.InstancedMesh(new THREE.TorusGeometry(0.5, 0.012, 6, 48).rotateX(Math.PI / 2), edges.material, 100);
        for (const mesh of [...kinds, edges, hoops]) {
            mesh.count = 0;
            mesh.frustumCulled = false;
            mesh.castShadow = mesh.receiveShadow = kinds.includes(mesh);
            parent.add(mesh);
        }
        const place = new THREE.Object3D();
        const put = (mesh, x, y, z, w, h, d, turn) => {
            place.position.set(x, y, z);
            place.scale.set(w, h, d);
            place.rotation.y = turn;
            place.updateMatrix();
            mesh.setMatrixAt(mesh.count, place.matrix);
            mesh.count += 1;
        };
        // A fine line of light around a roof
        const trim = (x, y, z, wide, turn) => {
            for (let i = 0; i < 4; i += 1) {
                const side = turn + i * Math.PI / 2;
                put(edges, x + Math.sin(side) * wide / 2, y, z + Math.cos(side) * wide / 2, wide, 0.008, 0.008, side);
            }
        };
        const street = new THREE.MeshBasicMaterial({ color: "#3fb8ab", transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false });
        const GAP = 0.6;
        let seed = 5;
        for (let ring = 0.62; ring < radius - 0.75; ring += GAP) {
            const line = add(parent, new THREE.TorusGeometry(ring + GAP / 2, 0.005, 6, 120), street, x0, 0.004, z0, false);
            line.rotation.x = Math.PI / 2;
            const many = Math.floor(ring * 2 * Math.PI / GAP);
            for (let i = 0; i < many; i += 1) {
                seed += 1;
                const angle = (i + 0.5) / many * 2 * Math.PI;
                const x = x0 + Math.cos(angle) * ring;
                const z = z0 + Math.sin(angle) * ring;
                // Two straight avenues cross in the middle.
                const avenue = Math.min(Math.abs(x - x0 + z - z0), Math.abs(x - x0 - z + z0)) / Math.SQRT2;
                if (free(x, z) < 0.3 || z > z0 + radius * 0.42 || (ring > 1.5 && avenue < 0.4)) continue;
                // The towers rise towards the centre of the town, a little to the back.
                const far = Math.hypot(x - x0, (z - z0 + radius * 0.36) * 1.15) / radius;
                const high = 0.14 + chance(seed + 0.4) * 0.14 + 1.75 * Math.exp(-far * far * 7) * (0.72 + chance(seed + 0.8) * 0.5);
                const wide = 0.3 + chance(seed + 0.1) * 0.07;
                const turn = -angle;
                if (high < 0.5) {
                    // Low houses stand in rows along the street.
                    const low = high * 0.62;
                    const long = GAP * 0.84;
                    put(kinds[0], x, low / 2, z, 0.24, low, long, turn);
                    for (const side of [-1, 1]) put(edges, x + Math.cos(angle) * 0.12 * side, low, z + Math.sin(angle) * 0.12 * side, 0.007, 0.007, long, turn);
                    continue;
                }
                if (seed % 5 === 0) {
                    put(kinds[1], x, high / 2, z, wide, high, wide, turn);
                    put(hoops, x, high, z, wide, 1, wide, turn);
                    continue;
                }
                // Each part of a tower is a little smaller than the one below it.
                const tiers = high > 1.25 ? [0.5, 0.32, 0.18] : [0.68, 0.32];
                let [from, size] = [0, wide];
                for (const share of tiers) {
                    put(kinds[0], x, from + high * share / 2, z, size, high * share, size, turn);
                    from += high * share;
                    trim(x, from, z, size, turn);
                    size *= 0.72;
                }
                if (high > 1.45) put(edges, x, from + 0.16, z, 0.012, 0.32, 0.012, 0);
            }
        }
    }
    return { M, look, block, add, pole, lathe, print, text, things, lamps, city, rings };
}

// Daylight from a window on the left, for reflections
function addDaylight(scene, renderer, { shadow = 2048, reach = 11 } = {}) {
    const room = new THREE.Scene();
    room.background = new THREE.Color("#b9c6c9");
    for (const [color, power, w, h, x, y, z] of [["#fff6e8", 5, 8, 6, -8, 8, 5], ["#dff0ff", 2.2, 10, 4, 8, 5, -7], ["#ffffff", 2.6, 12, 5, 0, 10, 0]]) {
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
        pane.position.set(x, y, z);
        pane.lookAt(0, 0, 0);
        room.add(pane);
    }
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(room, 0.04).texture;
    scene.environmentIntensity = 0.62;
    const sun = new THREE.DirectionalLight("#fff1dc", 2.5);
    sun.position.set(-7, 13, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(shadow);
    sun.shadow.radius = 4;
    sun.shadow.normalBias = 0.03;
    sun.shadow.bias = -0.0004;
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 40 });
    sun.shadow.camera.updateProjectionMatrix();
    scene.add(sun, sun.target);
}

// Night: cool light from above, and long lamps that shine in the glass
function addNight(scene, renderer, small) {
    const room = new THREE.Scene();
    room.background = new THREE.Color("#0a1c25");
    for (const [color, power, w, h, x, y, z] of [["#bfeaff", 5, 12, 1.2, 0, 9, 4], ["#7ff7e4", 3, 1, 9, -10, 4, 0], ["#ffd3a1", 2.4, 1, 8, 10, 4, 2], ["#8fc7ff", 2, 14, 1, 0, 5, -9]]) {
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
        pane.position.set(x, y, z);
        pane.lookAt(0, 0, 0);
        room.add(pane);
    }
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(room, 0.03).texture;
    scene.environmentIntensity = 1.5;
    const moon = new THREE.DirectionalLight("#cfe6ff", 1.5);
    moon.position.set(-6, 13, 7);
    moon.castShadow = true;
    moon.shadow.mapSize.setScalar(small ? 1024 : 2048);
    moon.shadow.radius = 5;
    moon.shadow.normalBias = 0.03;
    moon.shadow.bias = -0.0004;
    Object.assign(moon.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
    moon.shadow.camera.updateProjectionMatrix();
    scene.add(moon, moon.target);

    // A fine grid below everything, which disappears in the distance
    const grid = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: "varying vec2 at; void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: `varying vec2 at;
            void main() {
                vec2 cell = abs(fract(at) - 0.5);
                vec2 thin = smoothstep(vec2(0.0), fwidth(at) * 1.3, 0.5 - cell);
                float line = 1.0 - min(thin.x, thin.y);
                float far = length(at / vec2(15.0, 10.0));
                gl_FragColor = vec4(0.36, 0.85, 0.82, line * 0.2 * exp(-far * far));
            }`,
    }));
    grid.rotation.x = -Math.PI / 2;
    grid.position.y = -0.7;
    scene.add(grid);
}

// A round platform with a thin line of light around it, and its glow on the ground
function addDisc({ add, M, look, pole }, scene, x, z, radius, danger = false) {
    const top = look("#142c37", 0.32, 0.35, { clearcoat: 0.5 });
    add(scene, new THREE.CylinderGeometry(radius, radius - 0.06, 0.14, 128), top, x, -0.07, z);
    add(scene, new THREE.CylinderGeometry(radius - 0.22, radius - 0.4, 0.12, 128), M.black, x, -0.2, z);
    add(scene, new THREE.TorusGeometry(radius, 0.012, 8, 200), danger ? new THREE.MeshBasicMaterial({ color: "#ff5a4d", toneMapped: false }) : M.light, x, -0.012, z, false).rotation.x = Math.PI / 2;
    const glow = paint(256, 256, (pen) => {
        const fade = pen.createRadialGradient(128, 128, 40, 128, 128, 128);
        fade.addColorStop(0, danger ? "rgb(255 70 56 / 34%)" : "rgb(63 217 194 / 26%)");
        fade.addColorStop(1, danger ? "rgb(255 70 56 / 0%)" : "rgb(63 217 194 / 0%)");
        pen.fillStyle = fade;
        pen.fillRect(0, 0, 256, 256);
    });
    const plane = add(scene, new THREE.PlaneGeometry(radius * 2.9, radius * 2.9), new THREE.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, toneMapped: false }), x, -0.69, z, false);
    plane.rotation.x = -Math.PI / 2;
}

function createRenderer(canvas) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setClearColor(new THREE.Color("#000"), 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.02;
    return renderer;
}

// The model stands on the page itself. This is the soft shadow below it.
function addGroundShadow(scene, w, d, x = 0, z = 0, y = -0.3) {
    const texture = paint(512, 512, (pen) => {
        pen.filter = "blur(34px)";
        pen.fillStyle = "rgb(16 38 43 / 62%)";
        pen.fillRect(92, 92, 328, 328);
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.52, d * 1.52), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false }));
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x + 0.15, y, z + 0.12);
    scene.add(plane);
}

// ---------------------------------------------------------------- A living scene

// A route in the ground: straight, then at 45 degrees, then straight again, with round corners
function lanePath(a, b) {
    const [dx, dz] = [b.x - a.x, b.z - a.z];
    const slope = Math.min(Math.abs(dx), Math.abs(dz));
    const before = (Math.max(Math.abs(dx), Math.abs(dz)) - slope) / 2;
    const wide = Math.abs(dx) > Math.abs(dz);
    const straight = wide ? V(Math.sign(dx) * before, 0, 0) : V(0, 0, Math.sign(dz) * before);
    const corners = [V(a.x, 0, a.z), V(a.x, 0, a.z).add(straight), V(b.x, 0, b.z).sub(straight), V(b.x, 0, b.z)];
    const points = [corners[0]];
    for (const i of [1, 2]) {
        const [last, corner, next] = [corners[i - 1], corners[i], corners[i + 1]];
        const cut = Math.min(0.55, last.distanceTo(corner) / 2, corner.distanceTo(next) / 2);
        if (cut < 0.01) continue;
        const enter = corner.clone().add(last.clone().sub(corner).setLength(cut));
        const exit = corner.clone().add(next.clone().sub(corner).setLength(cut));
        for (let part = 0; part <= 1; part += 0.125) points.push(enter.clone().lerp(corner, part).lerp(corner.clone().lerp(exit, part), part));
    }
    return evenly([...points, corners[3]]);
}

// The same line with a point every 6 cm
function evenly(points) {
    const result = [points[0].clone()];
    let rest = 0.06;
    for (let i = 1; i < points.length; i += 1) {
        const long = points[i].distanceTo(points[i - 1]);
        let at = rest;
        for (; at <= long; at += 0.06) result.push(points[i - 1].clone().lerp(points[i], at / long));
        rest = at - long;
    }
    return result;
}

const inside = ({ x, z, hw, hd, turn }, point) => {
    const [dx, dz] = [point.x - x, point.z - z];
    return Math.abs(dx * Math.cos(turn) - dz * Math.sin(turn)) < hw - 0.03 && Math.abs(dx * Math.sin(turn) + dz * Math.cos(turn)) < hd - 0.03;
};

// Moves a profile (points [side, height]) along a path. lengths lets a light know where it is.
function sweep(path, profile, lengths = path.map(() => 0)) {
    const [places, along, across, faces] = [[], [], [], []];
    const many = profile.length;
    path.forEach((point, i) => {
        const way = path[Math.min(path.length - 1, i + 1)].clone().sub(path[Math.max(0, i - 1)]).setY(0).normalize();
        profile.forEach(([side, height], j) => {
            places.push(point.x - way.z * side, point.y + height, point.z + way.x * side);
            along.push(lengths[i]);
            across.push(j / (many - 1) * 2 - 1);
            if (i && j) {
                const at = i * many + j;
                faces.push(at, at - 1, at - many, at - 1, at - many - 1, at - many);
            }
        });
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(places, 3));
    geometry.setAttribute("far", new THREE.Float32BufferAttribute(along, 1));
    geometry.setAttribute("across", new THREE.Float32BufferAttribute(across, 1));
    geometry.setIndex(faces);
    geometry.computeVertexNormals();
    return geometry;
}

// What travels: a small bright point with a streak of light behind it. Numbered packets are small cubes.
function createSparks({ block, add }, night) {
    const ball = new THREE.SphereGeometry(0.05, 20, 14);
    const cube = block(0.15, 0.15, 0.15, 0.025);
    const vertexShader = "attribute float far; attribute float across; varying vec2 at; void main() { at = vec2(far, across); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
    return {
        head(packet, color) {
            const group = new THREE.Group();
            const bright = new THREE.Color(color).lerp(new THREE.Color("#fff"), night ? 0.55 : 0);
            const core = add(group, packet ? cube : ball, new THREE.MeshBasicMaterial({ color: bright, transparent: true, toneMapped: false }), 0, 0, 0, false);
            core.renderOrder = 4;
            return group;
        },
        streak: (color) => new THREE.ShaderMaterial({
            uniforms: { head: { value: 0 }, power: { value: 1 }, color: { value: new THREE.Color(color) }, white: { value: night ? 0.75 : 0.25 } },
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            vertexShader,
            fragmentShader: `uniform float head, power, white; uniform vec3 color; varying vec2 at;
                void main() {
                    float behind = head - at.x;
                    if (behind < -0.14) discard;
                    float tail = behind < 0.0 ? 1.0 + behind / 0.14 : exp(-behind * 1.35);
                    float core = exp(-pow(at.y / 0.16, 2.0));
                    float halo = exp(-pow(at.y / (0.14 + 0.34 * tail), 2.0)) * 0.5;
                    gl_FragColor = vec4(mix(color, vec3(1.0), core * tail * white), (core + halo) * tail * power);
                    #include <colorspace_fragment>
                }`,
        }),
        // The soft light around a fibre
        halo: (color, strength) => new THREE.ShaderMaterial({
            uniforms: { color: { value: new THREE.Color(color) }, strength: { value: strength } },
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            vertexShader,
            fragmentShader: "uniform vec3 color; uniform float strength; varying vec2 at; void main() { gl_FragColor = vec4(color, exp(-at.y * at.y * 5.0) * strength * (1.0 - at.y * at.y)); \n#include <colorspace_fragment>\n }",
        }),
    };
}

// alias: other names for the same thing, as used by the flat picture
function createModel(stage, { night = false, things, links = [], boards, city, square = [0, 0, 0, 0], view, views = {}, alias = {}, zoomable = false }, { onSelect, onCable, avoid = [] } = {}) {
    if (!window.THREE || !window.WebGL2RenderingContext) throw new Error("3D is not available");
    const canvas = make("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const small = Math.min(screen.width, screen.height) < 600;
    const renderer = createRenderer(canvas);
    renderer.shadowMap.autoUpdate = false;
    const labels = make("div", { className: "model-labels" });
    stage.append(canvas, labels);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(24, 1, 0.5, 120);
    if (night) addNight(scene, renderer, small);
    else addDaylight(scene, renderer, { shadow: small ? 1024 : 2048 });
    const kit = createKit(renderer);
    const { M, look, block, add } = kit;

    // Boards: [x, z, width, depth, material], or at night [x, z, radius, danger]
    for (const [x, z, w, d, material = "board"] of boards) {
        if (night) {
            addDisc(kit, scene, x, z, w, d === "danger");
            continue;
        }
        addGroundShadow(scene, w, d, x, z);
        add(scene, block(w, 0.26, d, 0.05), M[material === "city" ? "board" : material], x, -0.13, z);
        if (material !== "oak") add(scene, block(w + 0.02, 0.12, d + 0.02, 0.04), M.oak, x, -0.22, z);
    }

    // The things, each with a marker below it that shows where something happens
    const parts = {};
    for (const [name, { kind, at: [x, z], label, short, about, turn = 0, y = 0, scale = 1, shift = 0, ...more }] of Object.entries(things)) {
        const group = new THREE.Group();
        const info = kit.things[kind](group, more);
        group.position.set(x, y, z);
        group.rotation.y = turn;
        group.userData = { name, about };
        scene.add(group);
        const [hw, hd] = info.size.map((half) => half * scale);
        group.scale.multiplyScalar(scale);
        const marker = add(scene, block((hw + (night ? 0.05 : 0.1)) * 2, 0.03, (hd + (night ? 0.05 : 0.1)) * 2, 0.015), look(night ? "#2fbfae" : "#f2a144", 0.6, 0, { transparent: true, opacity: 0, emissive: night ? "#2fbfae" : "#f2a144", emissiveIntensity: night ? 0.7 : 0.2 }), x, y + 0.012, z, false);
        marker.rotation.y = turn;
        marker.visible = false;
        parts[name] = { ...info, kind, turn, group, marker, x, y, z, hw, hd, tall: info.high * scale, tip: (info.tip ?? 0) * scale, opened: 0 };
        if (label) {
            const tag = make(onSelect && about ? "button" : "span", { className: "model-name", textContent: label });
            if (onSelect && about) {
                tag.type = "button";
                tag.addEventListener("click", () => onSelect(about, tag));
            }
            labels.append(tag);
            parts[name].tag = tag;
            parts[name].label = label;
            parts[name].short = short;
            if (short) tag.setAttribute("aria-label", label);
            parts[name].tagAt = V(x + shift, y + 0.02, z + hd + 0.34);
        }
    }

    // Links: "a-b" is a glass fibre in the ground, "a~b" goes through the air, "a!b" is a listener (at night, a red line in the ground)
    const paths = {};
    const laneTop = 0.02;
    const sparks = createSparks(kit, night);
    const fibre = new THREE.MeshBasicMaterial({ color: night ? "#6fe9d8" : "#009484", toneMapped: false });
    const halo = sparks.halo(night ? "#3fd9c2" : "#00a08f", night ? 0.34 : 0.2);
    const redFibre = new THREE.MeshBasicMaterial({ color: "#ff6a5c", toneMapped: false });
    const redHalo = sparks.halo("#ff4d3d", 0.4);
    // HTTPS: a fine line on each side of the fibre
    const threads = new THREE.MeshBasicMaterial({ color: night ? "#b9fff3" : "#00756b", transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const wrap = (path) => {
        const made = [];
        for (const side of [-0.075, 0.075]) {
            const line = [0, 1, 2, 3, 4, 5, 6].map((i) => [side + Math.cos(i * Math.PI / 3) * 0.008, laneTop + Math.sin(i * Math.PI / 3) * 0.008]);
            const thread = add(scene, sweep(path, line), threads, 0, 0, 0, false);
            thread.renderOrder = 1;
            made.push(thread);
        }
        return made;
    };
    const waves = [];
    const cables = {};
    const signs = {}; // the travel times on the cables
    const arc = (radius, from, to, count, y = 0) => Array.from({ length: count + 1 }, (_, i) => {
        const angle = blend(from, to, i / count);
        return [Math.cos(angle) * radius, y + Math.sin(angle) * radius];
    });
    for (const link of links) {
        const [, from, type, to] = link.match(/^(\w+)([-~!])(\w+)$/);
        const [a, b] = [parts[from], parts[to]];
        if (type === "-" || (night && type === "!")) {
            const path = lanePath(a, b).filter((point) => !inside(a, point) && !inside(b, point));
            const cable = [];
            cables[`${from}-${to}`] = cable;
            cable.push(add(scene, sweep(path, arc(0.016, 0, Math.PI * 2, 8, laneTop)), type === "!" ? redFibre : fibre, 0, 0, 0, false));
            cable.push(add(scene, sweep(path, [[-0.11, 0.008], [0, 0.008], [0.11, 0.008]]), type === "!" ? redHalo : halo, 0, 0, 0, false));
            // HTTPS protects the way to the web server, but not the DNS question, the database or your own disk.
            if (type === "-" && ![a, b].some(({ kind }) => ["cabinet", "directory", "database", "jar", "store"].includes(kind))) cable.push(...wrap(path));
            paths[`${from}-${to}`] = path;
            if (onCable) {
                const name = `${from}-${to}`;
                const tag = make("button", { type: "button", className: "model-sign", hidden: true, tabIndex: -1, onclick: () => onCable(name) });
                tag.setAttribute("aria-hidden", "true"); // The card has the same buttons.
                labels.append(tag);
                signs[name] = { tag, at: path[Math.floor(path.length / 2)] };
            }
            continue;
        }
        const way = V(b.x - a.x, 0, b.z - a.z);
        const long = way.length();
        way.normalize();
        const edge = ({ hw, hd }) => Math.min(hw / Math.max(1e-6, Math.abs(way.x)), hd / Math.max(1e-6, Math.abs(way.z)));
        const point = (distance, y) => V(a.x + way.x * distance, y, a.z + way.z * distance);
        const [start, end] = [edge(a), long - edge(b)];
        const path = evenly(new THREE.CatmullRomCurve3([point(start, 0.35), point((start + end) / 2, 0.55), point(end, 0.4)]).getPoints(40));
        paths[`${from}-${to}`] = path;
        if (type === "~") wrap(path);
        const color = type === "!" ? "#c0291c" : night ? "#6fe9d8" : "#00a08f";
        const radio = [a, b].find(({ kind }) => kind === "wifi" || kind === "beacon");
        if (!radio) {
            const dot = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 });
            for (let i = 0; i < path.length; i += 3) add(scene, new THREE.SphereGeometry(0.032, 10, 8), dot, ...path[i].toArray(), false);
            continue;
        }
        // Radio waves: arcs that grow on their way from the Wi-Fi router
        const other = radio === a ? b : a;
        const heading = Math.atan2(other.z - radio.z, other.x - radio.x);
        for (let radius = 0.6; radius < long - Math.min(other.hw, other.hd); radius += 0.27) {
            const spread = Math.min(0.62, 0.62 / radius);
            const bow = Array.from({ length: 21 }, (_, i) => {
                const angle = heading + blend(-spread, spread, i / 20);
                return V(radio.x + Math.cos(angle) * radius, 0.4, radio.z + Math.sin(angle) * radius);
            });
            if (inside(other, bow[10])) break;
            const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4, depthWrite: false });
            add(scene, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bow), 24, 0.012, 8), material, 0, 0, 0, false);
            waves.push({ material, middle: bow[10] });
        }
    }
    if (city) {
        const lanes = Object.values(paths).flat();
        const [left, back, right, front] = square; // a square without houses
        const free = (x, z) => (x > left && x < right && z > back && z < front ? 0 : Math.min(
            ...lanes.map((point) => Math.hypot(x - point.x, z - point.z) - 0.16),
            // Leave space in front of a thing for its name.
            ...Object.values(parts).map((p) => Math.max(Math.abs(x - p.x) - p.hw - 0.1, z > p.z ? z - p.z - p.hd - 0.6 : p.z - z - p.hd - 0.05)),
        ));
        if (night) kit.rings(scene, city, free);
        else kit.city(scene, city, free, 0);
    }

    // Small lamps
    const lampMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), Math.max(1, kit.lamps.length));
    lampMesh.count = kit.lamps.length;
    lampMesh.frustumCulled = false;
    scene.add(lampMesh);
    scene.updateMatrixWorld(true);
    const place = new THREE.Object3D();
    kit.lamps.forEach((bulb, i) => {
        place.position.set(bulb.x, bulb.y, bulb.z).applyMatrix4(bulb.parent.matrixWorld);
        place.scale.setScalar(bulb.size);
        place.updateMatrix();
        lampMesh.setMatrixAt(i, place.matrix);
        bulb.tint = new THREE.Color(bulb.color);
        lampMesh.setColorAt(i, bulb.tint);
        let owner = bulb.parent;
        while (owner && !owner.userData.name) owner = owner.parent;
        bulb.owner = owner;
    });
    const dimmed = new THREE.Color();
    function blink(tick) {
        kit.lamps.forEach((bulb, i) => {
            const on = bulb.owner?.visible !== false && chance(i * 1.7 + Math.floor(tick * (0.4 + chance(i)))) > 0.28;
            lampMesh.setColorAt(i, dimmed.copy(bulb.tint).multiplyScalar(on ? 1 : 0.12));
        });
        if (lampMesh.instanceColor) lampMesh.instanceColor.needsUpdate = true;
    }

    // ---- Messages: a streak of light with a label. A ring opens where it arrives.
    let messages = [];
    const clock = () => performance.now();
    function trace(names, end) {
        const route = names.map((name) => alias[name] ?? name);
        const points = [];
        const legs = [];
        route.slice(1).forEach((to, i) => {
            const forward = paths[`${route[i]}-${to}`];
            const part = (forward ?? paths[`${to}-${route[i]}`]).map((point) => point.clone());
            points.push(...(forward ? part : part.reverse()));
            legs.push(points.length - 1);
        });
        const shift = V(end[0] / 60, 0, end[1] / 60);
        for (let i = 0; i < 30; i += 1) points.at(-1 - i)?.addScaledVector(shift, 1 - i / 30);
        const lengths = [0];
        for (let i = 1; i < points.length; i += 1) lengths.push(lengths[i - 1] + points[i].distanceTo(points[i - 1]));
        // Between two legs, the message is inside a device.
        const gates = legs.slice(0, -1).map((last, i) => ({ name: route[i + 1], enter: lengths[last], exit: lengths[last + 1] }));
        return { points, lengths, gates };
    }
    // The speed is the same all the way, with a soft start and a soft end.
    const SOFT = 0.12;
    function progress(part) {
        const whole = 1 - SOFT;
        if (part < SOFT) return part * part / (2 * SOFT) / whole;
        if (part > 1 - SOFT) return 1 - (1 - part) ** 2 / (2 * SOFT) / whole;
        return (part - SOFT / 2) / whole;
    }
    const glowing = { [ASK]: "#2ff0cf", [ANSWER]: "#ff9d3c", [LOST]: "#ff4d4d" };
    // open: the message can be read by everybody, also when the connection is secure
    function send(label, route, { color = ASK, time = 1800, delay = 0, leave = false, end = [0, 0], open = false } = {}) {
        if (calm && leave) return;
        const packet = /^[\d♪♫]( lost)?$/.test(label);
        const thing = sparks.head(packet, color);
        scene.add(thing);
        const path = trace(route, end);
        const light = new THREE.Mesh(sweep(path.points, [[-0.17, laneTop + 0.012], [-0.085, laneTop + 0.012], [0, laneTop + 0.012], [0.085, laneTop + 0.012], [0.17, laneTop + 0.012]], path.lengths), sparks.streak(night ? glowing[color] ?? color : color));
        const ring = add(scene, new THREE.TorusGeometry(0.3, 0.008, 6, 56), new THREE.MeshBasicMaterial({ color: night ? glowing[color] ?? color : color, transparent: true, depthWrite: false, toneMapped: false }), 0, 0, 0, false);
        ring.rotation.x = Math.PI / 2;
        ring.visible = false;
        light.frustumCulled = false;
        light.renderOrder = 2;
        scene.add(light);
        const tag = make("span", { className: "model-message", textContent: label });
        tag.style.background = color;
        tag.classList.toggle("locked", Boolean(state.secure && !open && !packet));
        tag.hidden = true;
        thing.visible = false;
        labels.append(tag);
        messages.push({ thing, light, ring, tag, ...path, start: clock() + (calm ? -1e6 : delay * PACE), time: time * PACE, leave });
        wake();
    }
    function clear() {
        for (const { thing, light, ring, tag } of messages) {
            scene.remove(thing, light, ring);
            ring.geometry.dispose();
            ring.material.dispose();
            thing.children[0].material.dispose();
            light.geometry.dispose();
            light.material.dispose();
            tag.remove();
        }
        messages = [];
    }
    const spot = V(0, 0, 0);
    function along({ points, lengths }, distance) {
        const target = Math.max(0, distance);
        const i = Math.max(1, lengths.findIndex((length) => length >= target));
        const piece = lengths[i] - lengths[i - 1] || 1;
        return spot.copy(points[i - 1]).lerp(points[i], (target - lengths[i - 1]) / piece);
    }

    // ---- The camera: what it looks at, what must fit, from how high and from which side
    // side: 1 keeps the picture beside something that covers the left of the stage, 0 uses the full width
    const base = { y: 0.4, up: 0.62, turn: 0, side: 0, ...view };
    const keys = ["x", "y", "z", "wide", "high", "up", "turn", "side"];
    let cover = { left: 0, top: 0 };
    function setCover(left, top) {
        cover = { left, top };
        wake();
    }
    let from = base;
    let goal = base;
    let seen = { ...base };
    let movedAt = -1e6;
    let spin = 0;
    let tilt = 0;
    function setView(name, still = false) {
        const next = { ...base, ...views[name] };
        from = { ...seen };
        goal = next;
        movedAt = still ? -1e6 : clock();
        spin = tilt = 0;
        zoom = 1;
        pan.set(0, 0, 0);
        wake();
    }

    // The reader's own zoom: how much closer, and how far the middle of the picture has moved
    let zoom = 1;
    let zoomNow = 1;
    const pan = V(0, 0, 0);
    const panNow = V(0, 0, 0);
    const far = (view) => Math.max(view.high, view.wide / camera.aspect);
    const ground = new THREE.Plane(V(0, 1, 0), 0);
    // The point on the ground below a place on the canvas
    function groundAt(x, y) {
        const box = canvas.getBoundingClientRect();
        pointer.set((x - box.left) / box.width * 2 - 1, 1 - (y - box.top) / box.height * 2);
        ray.setFromCamera(pointer, camera);
        return ray.ray.intersectPlane(ground, V(0, 0, 0));
    }
    function zoomBy(factor, x, y) {
        const middle = V(goal.x, goal.y, goal.z).add(pan);
        // Never farther away than the whole model, and never inside a thing
        const least = Math.min(1, far(goal) / far(base));
        const most = Math.max(1.5, far(goal) / 1.6);
        const next = Math.min(most, Math.max(least, zoom * factor));
        const fixed = (x === undefined ? null : groundAt(x, y)) ?? middle.clone();
        // What is below the pointer stays below the pointer.
        middle.sub(fixed).multiplyScalar(zoom / next).add(fixed);
        zoom = next;
        if (next === least) middle.set(least < 1 ? base.x : goal.x, least < 1 ? base.y : goal.y, least < 1 ? base.z : goal.z);
        movePan(middle);
    }
    // Moves the picture by a distance on the screen, like a map. The turn and the height of the camera stay the same.
    let pointSize = 0.01;
    function panBy(x, y, soft = false) {
        const turn = seen.turn + spin;
        const deep = y * pointSize / Math.max(0.45, Math.sin(seen.up + tilt));
        const wide = x * pointSize;
        const middle = V(goal.x, goal.y, goal.z).add(pan);
        middle.x += Math.sin(turn) * deep - Math.cos(turn) * wide;
        middle.z -= Math.cos(turn) * deep + Math.sin(turn) * wide;
        movePan(middle);
        if (!soft) panNow.copy(pan);
    }
    function movePan(middle) {
        middle.x = Math.min(base.wide / 2, Math.max(-base.wide / 2, middle.x));
        middle.z = Math.min(9, Math.max(-9, middle.z));
        middle.y = Math.min(2, Math.max(0, middle.y));
        pan.set(middle.x - goal.x, middle.y - goal.y, middle.z - goal.z);
        settled = 0;
        wake();
    }
    let width = 1;
    let height = 1;
    let detail = 1;
    function resize() {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        if (!width || !height) return;
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * detail);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        draw(clock());
    }
    function pin(element, at, lift = 0) {
        spot.copy(at).project(camera);
        const half = element.offsetWidth / 2;
        const x = (spot.x + 1) / 2 * width;
        const y = (1 - spot.y) / 2 * height - lift;
        const inside = spot.z < 1 && x > -half * 0.3 && x < width + half * 0.3 && y > 0 && y < height;
        element.style.visibility = inside ? "visible" : "hidden";
        element.style.transform = `translate(${Math.round(Math.min(width - half - 3, Math.max(half + 3, x)))}px, ${Math.round(y)}px) translate(-50%, -50%)`;
    }

    // ---- Names stand straight above their things, on a thin line, so it is always clear what they belong to
    // The rectangle that a thing fills on the screen
    function frameOf({ x, y, z, hw, hd, tall, tip }) {
        const frame = { left: 1e6, right: -1e6, top: 1e6, bottom: -1e6 };
        for (const dx of [-hw, hw]) for (const dy of [0, tall]) for (const dz of [-hd, hd]) {
            spot.set(x + dx, y + dy, z + dz).project(camera);
            if (spot.z >= 1) return null;
            const [px, py] = [(spot.x + 1) / 2 * width, (1 - spot.y) / 2 * height];
            frame.left = Math.min(frame.left, px);
            frame.right = Math.max(frame.right, px);
            frame.top = Math.min(frame.top, py);
            frame.bottom = Math.max(frame.bottom, py);
        }
        // Where the line starts: the middle of the top, or of the front if there is no space above
        const point = (py, pz) => {
            spot.set(x, py, pz).project(camera);
            return [(spot.x + 1) / 2 * width, (1 - spot.y) / 2 * height];
        };
        frame.tip = point(y + tall, z + tip);
        frame.foot = point(y, z + hd);
        frame.top = Math.min(frame.top, frame.tip[1]);
        return frame;
    }
    const shared = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    let covers = [];
    let coversAt = -1e6;
    function placeNames(ease, now) {
        if (now - coversAt > 250) {
            coversAt = now;
            const box = canvas.getBoundingClientRect();
            covers = avoid.map((element) => element.getBoundingClientRect()).filter((r) => r.width).map((r) => ({ left: r.left - box.left, right: r.right - box.left, top: r.top - box.top, bottom: r.bottom - box.top }));
        }
        // The names of the things that take part in this step come first.
        const all = Object.entries(parts).filter(([, { group }]) => group.visible)
            .sort(([a], [b]) => state.busy.includes(b) - state.busy.includes(a)).map(([, part]) => part);
        for (const part of all) part.frame = frameOf(part);
        const taken = Object.values(signs).filter(({ tag }) => !tag.hidden).map(({ tag, at }) => {
            spot.copy(at).project(camera);
            const [x, y] = [(spot.x + 1) / 2 * width, (1 - spot.y) / 2 * height];
            return { left: x - tag.offsetWidth / 2, right: x + tag.offsetWidth / 2, top: y - tag.offsetHeight / 2, bottom: y + tag.offsetHeight / 2 };
        });
        let changing = false;
        for (const part of all) {
            const { tag, frame } = part;
            if (!tag || tag.hidden) continue;
            const [w, h] = [tag.offsetWidth, tag.offsetHeight];
            const seenNow = frame && w && frame.right > 0 && frame.left < width && frame.bottom > 0 && frame.top < height;
            tag.style.visibility = seenNow ? "visible" : "hidden";
            if (!seenNow) {
                part.nameAt = null;
                continue;
            }
            // The name only moves up and down on its line. A longer line costs a little, a covered thing costs more.
            let best = null;
            for (let i = 0; i < 9; i += 1) {
                const below = i === 8;
                const [x, from] = below ? frame.foot : frame.tip;
                const dy = below ? h / 2 + 12 : -h / 2 - 12 - i * 15;
                const area = { left: x - w / 2, right: x + w / 2, top: from + dy - h / 2, bottom: from + dy + h / 2 };
                const outside = w * h - shared(area, { left: 0, right: width, top: 0, bottom: height });
                let cost = (below ? 0.5 : i * 0.07) + outside / (w * h) * 3 - (part.spot === i ? 0.12 : 0);
                const line = { left: x - 1, right: x + 1, top: Math.min(from, area.bottom), bottom: Math.max(from, area.top) };
                for (const other of all) {
                    if (other === part || !other.frame) continue;
                    cost += shared(area, other.frame) / (w * h) * 0.7;
                    if (shared(line, other.frame) > 24) cost += 0.3;
                }
                for (const other of [...taken, ...covers]) cost += shared(area, other) / (w * h) * 4;
                if (!best || cost < best.cost) best = { cost, i, x, from, dy, area, below };
            }
            // Without a free place, a name waits until the reader zooms in.
            if (taken.some((other) => shared(best.area, other) > w * h * 0.04)) {
                tag.style.visibility = "hidden";
                part.nameAt = null;
                continue;
            }
            taken.push(best.area);
            // When the name rises or sinks, it moves softly.
            if (!part.nameAt || calm || part.nameAt.below !== best.below) part.nameAt = { dy: best.dy, below: best.below };
            else if (Math.abs(best.dy - part.nameAt.dy) > 0.5) {
                part.nameAt.dy = blend(part.nameAt.dy, best.dy, ease);
                changing = true;
            }
            part.spot = best.i;
            tag.classList.add("on-line");
            tag.classList.toggle("under", best.below);
            tag.style.setProperty("--line", `${Math.max(0, Math.round(Math.abs(part.nameAt.dy) - h / 2))}px`);
            tag.style.transform = `translate(${Math.round(best.x)}px, ${Math.round(best.from + part.nameAt.dy)}px) translate(-50%, -50%)`;
        }
        return changing;
    }

    // ---- What is true in this step
    let state = { busy: [], broken: [], cut: [], secure: false, hidden: [] };
    const shown = {};
    function set(next) {
        state = { busy: [], broken: [], cut: [], notes: {}, signs: {}, named: false, secure: false, hidden: [], screens: {}, ...next };
        for (const [name, part] of Object.entries(parts)) {
            const isHidden = state.hidden.includes(name);
            part.group.visible = !isHidden;
            if (part.tag) part.tag.hidden = isHidden;
            part.tag?.classList.toggle("busy", state.busy.includes(name));
            if (part.tag) {
                part.tag.classList.toggle("short", Boolean(state.named && part.short));
                // A thing with a short name, such as a router, only shows it when it matters.
                const note = state.notes[name];
                const isBusy = state.busy.includes(name);
                if (part.short) part.tag.hidden = isHidden || !(state.named || note || isBusy);
                part.tag.textContent = (state.named && part.short ? part.short : part.label) + (note ? `: ${note}` : "");
            }
            const isBroken = state.broken.includes(name);
            part.tag?.classList.toggle("broken", isBroken);
            for (const color of ["color", "emissive"]) part.marker.material[color].set(isBroken ? "#e5382a" : night ? "#2fbfae" : "#f2a144");
            if (part.inside) part.inside.visible = !state.hidden.includes(`${name}.inside`);
        }
        for (const [name, { tag }] of Object.entries(signs)) {
            const { text = "", kind = "" } = state.signs[name] ?? {};
            tag.hidden = !text;
            tag.textContent = text;
            tag.className = `model-sign ${kind}`;
        }
        for (const [name, meshes] of Object.entries(cables)) for (const mesh of meshes) mesh.visible = !state.cut.includes(name);
        for (const [name, content] of Object.entries(state.screens)) {
            const text = JSON.stringify(content);
            if (shown[name] === text) continue;
            shown[name] = text;
            parts[name].show(content);
        }
        blink(clock() / 400);
        renderer.shadowMap.needsUpdate = true;
        wake();
    }

    let secure = 0;
    let last = 0;
    let lastBlink = 0;
    let slow = 0;
    let settled = 0;
    function draw(now) {
        const gap = Math.min(0.1, (now - last) / 1000);
        last = now;
        const ease = calm ? 1 : Math.min(1, gap * 6);
        let moving = false;
        const toward = (value, wanted) => {
            if (Math.abs(value - wanted) < 0.004) return wanted;
            moving = true;
            return blend(value, wanted, ease);
        };

        const part = calm ? 1 : Math.min(1, (now - movedAt) / 1400);
        if (part < 1) moving = true;
        const smooth = part * part * part * (part * (part * 6 - 15) + 10);
        for (const key of keys) seen[key] = blend(from[key], goal[key], smooth);
        const half = Math.tan(camera.fov * Math.PI / 360);
        const left = cover.left * seen.side;
        const fit = Math.max(seen.high * height / (height - cover.top), seen.wide / camera.aspect * width / (width - left));
        if (cover.left || cover.top) camera.setViewOffset(width, height, -left / 2, -cover.top / 2, width, height);
        else camera.clearViewOffset();
        // Both change in step, so the point below the pointer does not drift.
        if (Math.abs(zoomNow / zoom - 1) > 0.002 || panNow.distanceTo(pan) > 0.002) {
            zoomNow = 1 / blend(1 / zoomNow, 1 / zoom, ease);
            panNow.lerp(pan, ease);
            moving = true;
        }
        const distance = fit / (2 * half) / zoomNow;
        pointSize = fit / zoomNow / height;
        const [atX, atY, atZ] = [seen.x + panNow.x, seen.y + panNow.y, seen.z + panNow.z];
        const up = Math.min(1.45, Math.max(0.1, seen.up + tilt));
        const turn = seen.turn + spin;
        camera.position.set(atX - Math.sin(turn) * Math.cos(up) * distance, atY + Math.sin(up) * distance, atZ + Math.cos(turn) * Math.cos(up) * distance);
        camera.lookAt(atX, atY, atZ);
        camera.updateMatrixWorld();

        secure = toward(secure, state.secure ? 1 : 0);
        threads.opacity = secure * (night ? 0.75 : 0.8);
        for (const [name, part] of Object.entries(parts)) {
            const busy = (state.busy.includes(name) || state.broken.includes(name)) && part.group.visible ? 1 : 0;
            const material = part.marker.material;
            material.opacity = toward(material.opacity, busy * (night ? 0.6 : 1));
            part.marker.visible = material.opacity > 0.01;
            if (part.open && Math.abs(part.opened - busy) > 0.004) {
                part.opened = toward(part.opened, busy);
                part.open(part.opened);
                renderer.shadowMap.needsUpdate = true;
            }
        }
        if (!calm && now - lastBlink > 240) {
            lastBlink = now;
            blink(now / 400);
        }
        const passing = new Set();
        for (const message of messages) {
            const at = (now - message.start) / message.time;
            const visible = at >= 0 && !(message.leave && at >= 1);
            const after = Math.max(0, now - message.start - message.time);
            if (after < 700) moving = true;
            const long = message.lengths.at(-1);
            // A message that stays stops in front of the device, where everybody can see it.
            const reach = message.leave ? long : Math.max(long * 0.5, long - 0.3);
            const gone = reach * progress(Math.min(1, Math.max(0, at)));
            for (const { name, enter, exit } of message.gates) if (gone > enter - 0.1 && gone < exit + 0.1) passing.add(name);
            const { thing, light, ring, tag } = message;
            thing.visible = visible;
            tag.hidden = !visible;
            light.visible = at >= 0 && after < 700;
            light.material.uniforms.head.value = gone;
            light.material.uniforms.power.value = 1 - Math.min(1, after / 700);
            const spotNow = along(message, gone);
            ring.visible = !calm && at >= 1 && after < 700;
            if (ring.visible) {
                const open = 1 - (1 - after / 700) ** 3;
                ring.position.set(spotNow.x, spotNow.y + laneTop + 0.02, spotNow.z);
                ring.scale.setScalar(0.3 + open * 1.5);
                ring.material.opacity = (1 - after / 700) * 0.9;
            }
            if (!visible) continue;
            thing.position.set(spotNow.x, spotNow.y + (thing.children[0].geometry.type === "SphereGeometry" ? 0.045 : 0.09), spotNow.z);
            thing.rotation.y = -turn;
            for (const wave of waves) wave.near = Math.max(wave.near ?? 0, 1 - wave.middle.distanceTo(spotNow) / 0.8);
            pin(tag, thing.position, 26);
        }
        for (const wave of waves) {
            wave.material.opacity = 0.38 + Math.max(0, wave.near ?? 0) * 0.62;
            wave.near = 0;
        }
        for (const name of passing) {
            parts[name].marker.visible = true;
            parts[name].marker.material.opacity = Math.max(parts[name].marker.material.opacity, 0.85);
        }
        for (const { tag, at } of Object.values(signs)) if (!tag.hidden) pin(tag, at);
        if (zoomable) moving = placeNames(ease, now) || moving;
        else for (const { tag, tagAt } of Object.values(parts)) if (tag && !tag.hidden) pin(tag, tagAt);
        renderer.render(scene, camera);

        // On a slow computer, draw fewer points instead of fewer pictures.
        slow = moving ? Math.max(0, slow + (gap > 0.027 ? 1 : -1)) : 0;
        if (slow > 40 && detail > 0.55) {
            detail -= 0.15;
            slow = 0;
            resize();
        }
        return moving;
    }

    // Draw all the time only while something moves. Otherwise the lamps need a few pictures each second.
    let onScreen = false;
    let frame = 0;
    let timer = 0;
    function loop(now) {
        frame = 0;
        if (!onScreen) return;
        settled = draw(now) ? 0 : settled + 1;
        if (settled < 3) wake();
        else if (!calm) timer = setTimeout(wake, 250);
    }
    function wake() {
        clearTimeout(timer);
        if (!frame) frame = requestAnimationFrame(loop);
    }
    new IntersectionObserver((entries) => {
        onScreen = entries.at(-1).isIntersecting;
        if (onScreen) wake();
    }).observe(stage);
    new ResizeObserver(resize).observe(canvas);

    // Drag to look around, or to move the picture if it is zoomable. Then the right button or Shift looks around.
    // Select a thing to find out what it is.
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let press = null;
    const fingers = new Map();
    // Two fingers: closer or farther, to the side, and around
    function pinch(event) {
        const [a, b] = [...fingers.values()];
        const before = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, wide: Math.hypot(a.x - b.x, a.y - b.y), angle: Math.atan2(b.y - a.y, b.x - a.x) };
        Object.assign(fingers.get(event.pointerId), { x: event.clientX, y: event.clientY });
        const now = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, wide: Math.hypot(a.x - b.x, a.y - b.y) };
        const [from, to] = [groundAt(before.x, before.y), groundAt(now.x, now.y)];
        zoomBy(now.wide / Math.max(1, before.wide), now.x, now.y);
        const twist = Math.atan2(b.y - a.y, b.x - a.x) - before.angle;
        spin = Math.min(0.9, Math.max(-0.9, spin + Math.atan2(Math.sin(twist), Math.cos(twist))));
        if (from && to) movePan(V(goal.x, goal.y, goal.z).add(pan).add(from.sub(to)));
    }
    if (zoomable) {
        stage.style.touchAction = canvas.style.touchAction = "none";
        canvas.addEventListener("contextmenu", (event) => event.preventDefault());
        // A finger can also start on a label.
        stage.addEventListener("pointerdown", (event) => {
            if (event.pointerType !== "touch") return;
            fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
            if (fingers.size > 1) press = null;
        }, true);
        stage.addEventListener("pointermove", (event) => {
            if (!fingers.has(event.pointerId)) return;
            if (fingers.size === 2) pinch(event);
            else Object.assign(fingers.get(event.pointerId), { x: event.clientX, y: event.clientY });
        }, true);
        for (const name of ["pointerup", "pointercancel"]) stage.addEventListener(name, (event) => fingers.delete(event.pointerId));
        stage.addEventListener("wheel", (event) => {
            event.preventDefault();
            const step = event.deltaY * [1, 33, 400][event.deltaMode] * (event.ctrlKey ? 4 : 1);
            zoomBy(Math.exp(-Math.min(160, Math.max(-160, step)) * 0.002), event.clientX, event.clientY);
        }, { passive: false });
    }
    function find(event) {
        const box = canvas.getBoundingClientRect();
        pointer.set((event.clientX - box.left) / box.width * 2 - 1, 1 - (event.clientY - box.top) / box.height * 2);
        ray.setFromCamera(pointer, camera);
        let object = ray.intersectObjects(Object.values(parts).map(({ group }) => group), true)[0]?.object;
        while (object && !object.userData.name) object = object.parent;
        return object?.userData.about && onSelect ? object.userData : null;
    }
    function startPress(event) {
        if (fingers.size > 1) return;
        press = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, spin, tilt, moved: false, moves: zoomable && event.button === 0 && !event.shiftKey };
    }
    canvas.addEventListener("pointerdown", (event) => {
        startPress(event);
        canvas.setPointerCapture(event.pointerId);
    });
    // A drag can start on a name. A click on a name still explains the thing.
    if (zoomable) {
        labels.addEventListener("pointerdown", startPress);
        labels.addEventListener("pointermove", (event) => {
            if (!press || Math.hypot(event.clientX - press.x, event.clientY - press.y) <= 6) return;
            press.moved = true;
            canvas.setPointerCapture(event.pointerId);
        });
        labels.addEventListener("pointerup", () => { press = null; });
    }
    canvas.addEventListener("pointermove", (event) => {
        if (fingers.size > 1) return;
        if (!press) {
            canvas.style.cursor = find(event) ? "pointer" : "grab";
            return;
        }
        const [x, y] = [event.clientX - press.x, event.clientY - press.y];
        if (Math.hypot(x, y) > 6) press.moved = true;
        if (!press.moved) return;
        if (press.moves) {
            panBy(event.clientX - press.lastX, event.clientY - press.lastY);
            Object.assign(press, { lastX: event.clientX, lastY: event.clientY });
            canvas.style.cursor = "grabbing";
            return;
        }
        spin = Math.min(0.9, Math.max(-0.9, press.spin - x * 0.005));
        if (event.pointerType === "mouse") tilt = Math.min(0.6, Math.max(-0.4, press.tilt + y * 0.004));
        canvas.style.cursor = "grabbing";
        settled = 0;
        wake();
    });
    canvas.addEventListener("pointerup", (event) => {
        const found = press && !press.moved ? find(event) : null;
        press = null;
        if (found) onSelect(found.about, parts[found.name].tag);
    });
    canvas.addEventListener("pointercancel", () => { press = null; });

    document.fonts?.ready.then(() => { settled = 0; wake(); });
    resize();
    renderer.shadowMap.needsUpdate = true;
    return { send, clear, set, setView, setCover, zoomBy, panBy, isMoved: () => zoom !== 1 || pan.length() > 0.01, resize, wake: () => { settled = 0; wake(); } };
}
