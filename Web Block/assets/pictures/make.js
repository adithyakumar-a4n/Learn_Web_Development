// Draws the pictures of the lessons. Every picture is a small model, made with the kit of model.js.

const W = 1760;
const H = 760;

// A person made of turned wood, as in an architect's model
function peg({ add, lathe, look, M }, parent, x, z, color, size = 1) {
    const body = add(parent, lathe([[0, 0], [0.3, 0], [0.32, 0.05], [0.27, 0.45], [0.16, 0.86], [0.1, 0.95], [0, 0.95]]), look(color, 0.5, 0, { clearcoat: 0.3 }), x, 0, z);
    body.scale.setScalar(size);
    add(body, new THREE.SphereGeometry(0.2, 32, 24), M.oak, 0, 1.1, 0);
    return body;
}
const base = ({ add, block, M }, scene, w, d, top = "board") => {
    addGroundShadow(scene, w, d);
    add(scene, block(w, 0.26, d, 0.05), M[top], 0, -0.13, 0);
    if (top !== "oak") add(scene, block(w + 0.02, 0.12, d + 0.02, 0.04), M.oak, 0, -0.22, 0);
};
const tree = (kit, scene, x, z, size) => {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    kit.things.tree(group, { size });
    scene.add(group);
};
const put = (kit, scene, kind, x, z, options = {}) => {
    const group = new THREE.Group();
    group.position.set(x, options.y ?? 0, z);
    group.rotation.y = options.turn ?? 0;
    const info = kit.things[kind](group, options);
    scene.add(group);
    return { group, ...info };
};
// Four walls with a door, windows and a roof with two slopes
function house(kit, scene, x, { wall, roof, door, pane, light }) {
    const { add, block, look } = kit;
    const group = new THREE.Group();
    group.position.x = x;
    scene.add(group);
    const paintWall = look(wall, 0.85);
    add(group, block(2.3, 1.5, 1.8, 0.02), paintWall, 0, 0.75, 0);
    const gable = new THREE.CylinderGeometry(1.35, 1.35, 1.8, 3);
    const top = add(group, gable, paintWall, 0, 1.62, 0);
    top.rotation.set(Math.PI / 2, 0, 0);
    top.rotation.order = "XZY";
    top.rotation.set(Math.PI / 2, Math.PI, 0);
    top.scale.set(0.985, 1, 0.62);
    for (const side of [-1, 1]) {
        const slope = add(group, block(1.62, 0.09, 2.1, 0.02), look(roof, 0.75), side * 0.62, 1.98, 0);
        slope.rotation.z = -side * 0.74;
    }
    add(group, block(0.5, 0.95, 0.06, 0.02), look(door, 0.6), 0, 0.48, 0.91);
    add(group, new THREE.SphereGeometry(0.035, 16, 12), kit.M.brass, 0.17, 0.48, 0.96);
    for (const side of [-1, 1]) {
        add(group, block(0.54, 0.56, 0.05, 0.02), kit.M.white, side * 0.72, 0.85, 0.9);
        add(group, block(0.44, 0.46, 0.05, 0.01), look(pane, 0.2, 0, light ? { emissive: "#ffc65c", emissiveIntensity: 1.1 } : { clearcoat: 1 }), side * 0.72, 0.85, 0.915);
    }
    return group;
}

const pictures = {
    // The internet is the road. The web is one of the vans.
    road(kit, scene) {
        const { add, block, look, M, print, text } = kit;
        base(kit, scene, 13.4, 4.2);
        add(scene, block(13.42, 0.06, 1.9, 0.01), look("#4c5a60", 0.9), 0, 0.01, 0.55);
        for (let i = 0; i < 12; i += 1) add(scene, block(0.6, 0.02, 0.08, 0.005, 1), M.white, -6 + i * 1.1, 0.045, 1.18, false);
        [["Web", "#00857a"], ["Email", "#d9730d"], ["Calls", "#4f6d7f"], ["Games", "#7d4a63"]].forEach(([name, color], i) => {
            const van = new THREE.Group();
            van.position.set(-4.7 + i * 3.1, 0.04, 0.42);
            scene.add(van);
            const shell = look(color, 0.35, 0, { clearcoat: 0.9, clearcoatRoughness: 0.15 });
            add(van, block(1.7, 1.08, 1, 0.08, 5), shell, -0.25, 0.75, 0);
            add(van, block(0.72, 0.62, 0.98, 0.1, 5), shell, 0.86, 0.5, 0);
            const cab = add(van, block(0.62, 0.52, 0.92, 0.09, 5), look("#22333a", 0.12, 0, { clearcoat: 1 }), 0.66, 0.96, 0);
            cab.rotation.z = -0.28;
            print(van, 1.36, 0.56, text(name, "#fff"), -0.27, 0.8, 0.505, { transparent: true });
            for (const x of [-0.7, 0.78]) for (const z of [-0.42, 0.42]) {
                const wheel = add(van, new THREE.CylinderGeometry(0.23, 0.23, 0.18, 32), M.black, x, 0.23, z);
                wheel.rotation.x = Math.PI / 2;
                add(wheel, new THREE.CylinderGeometry(0.11, 0.11, 0.19, 24), M.aluminium);
            }
            add(van, new THREE.SphereGeometry(0.07, 16, 12), look("#fff4cf", 0.2), 1.2, 0.45, 0.34);
        });
        for (let i = 0; i < 9; i += 1) tree(kit, scene, -6 + i * 1.5, -1.45 + (i % 2) * 0.35, 1.2 + chance(i) * 0.6);
        return { y: 0.55, z: 0, wide: 13.8, high: 4.8, up: 0.36, turn: 0.1 };
    },
    // One photo, cut into four numbered parcels
    packets(kit, scene) {
        const { add, block, look, M, print } = kit;
        base(kit, scene, 13.4, 4.2, "oak");
        const frame = new THREE.Group();
        frame.position.set(-4.7, 0, -0.1);
        frame.rotation.set(-0.16, 0.12, 0);
        scene.add(frame);
        add(frame, block(3.1, 2.4, 0.05, 0.01), M.paper, 0, 1.2, 0);
        print(frame, 2.8, 2.1, (pen, w, h) => drawPhoto(pen, 0, 0, w, h, "hills"), 0, 1.2, 0.03);
        for (let i = 0; i < 4; i += 1) {
            const box = new THREE.Group();
            box.position.set(-1.35 + i * 2.05, 0, 0.1 + (i % 2) * 0.2);
            box.rotation.y = -0.14 + chance(i) * 0.2;
            scene.add(box);
            add(box, block(1.55, 1.15, 1.2, 0.03), look("#c99d68", 0.88), 0, 0.575, 0);
            add(box, block(0.22, 1.16, 1.21, 0.01), look("#e3d2b4", 0.5), 0.5, 0.578, 0);
            print(box, 1.0, 0.86, (pen, w, h) => {
                pen.fillStyle = "#fffdf6";
                pen.fillRect(0, 0, w, h);
                pen.fillStyle = "#00857a";
                pen.fillRect(0, 0, w, h * 0.4);
                pen.fillStyle = "#fff";
                pen.font = `800 ${h * 0.3}px ${SANS}`;
                pen.textAlign = "center";
                pen.fillText(`${i + 1} of 4`, w / 2, h * 0.31);
                pen.fillStyle = "#10262b";
                pen.font = `600 ${h * 0.15}px ${MONO}`;
                pen.fillText("To", w / 2, h * 0.61);
                pen.fillText("203.0.113.10", w / 2, h * 0.82);
            }, -0.17, 0.6, 0.605);
            const piece = print(box, 0.95, 0.72, (pen, w, h) => drawPhoto(pen, -w * (i % 2), -h * Math.floor(i / 2), w * 2, h * 2, "hills"), -0.17, 1.156, 0);
            piece.rotation.x = -Math.PI / 2;
        }
        return { y: 0.8, z: 0, wide: 13.6, high: 4.8, up: 0.42, turn: 0 };
    },
    // People read the name on the sign. The post needs the number on the house.
    address(kit, scene) {
        const { add, block, look, M, print, text, pole } = kit;
        base(kit, scene, 13.4, 4.2);
        add(scene, block(13.42, 0.04, 1.2, 0.01), look("#c9cfce", 0.95), 0, 0.01, 1.35);
        const front = look("#e9dcc6", 0.85);
        for (const [x, w, h, tone] of [[-1.7, 2, 2.6, "#d3dcdc"], [3.9, 2.2, 2.3, "#dcd6cc"]]) {
            add(scene, block(w, h, 1.7, 0.02), look(tone, 0.85), x, h / 2, -0.55);
            for (const dx of [-0.5, 0.5]) for (const y of [0.75, 1.65]) add(scene, block(0.5, 0.6, 0.05, 0.01), look("#5d757c", 0.2, 0, { clearcoat: 1 }), x + dx, y, 0.31);
        }
        add(scene, block(3.1, 2.9, 1.9, 0.02), front, 1.05, 1.45, -0.5);
        add(scene, block(3.3, 0.14, 2.1, 0.02), M.oak, 1.05, 2.95, -0.5);
        add(scene, block(2.7, 0.52, 0.1, 0.02), M.teal, 1.05, 2.3, 0.5);
        print(scene, 2.5, 0.42, text("cafe.example", "#fff"), 1.05, 2.3, 0.556, { transparent: true });
        add(scene, block(1.45, 1.1, 0.05, 0.01), look("#4b636a", 0.12, 0, { clearcoat: 1 }), 0.55, 1.05, 0.46);
        add(scene, block(0.7, 1.5, 0.06, 0.02), M.walnut, 1.95, 0.75, 0.46);
        for (let i = 0; i < 8; i += 1) add(scene, block(0.2, 0.05, 0.6, 0.01), i % 2 ? M.white : M.amber, -0.25 + i * 0.2, 1.78, 0.7).rotation.x = 0.4;
        const plate = add(scene, block(1.12, 0.32, 0.06, 0.02), M.brass, 1.98, 1.74, 0.5);
        print(plate, 1.04, 0.25, text("203.0.113.10", "#241a08"), 0, 0, 0.034, { transparent: true });
        add(scene, pole(0.06, 2.75), M.dark, -5.1, 1.37, 0.6);
        const sign = add(scene, block(2.9, 0.62, 0.1, 0.04), M.teal, -3.75, 2.35, 0.7);
        print(sign, 2.6, 0.44, text("cafe.example", "#fff"), 0, 0, 0.056, { transparent: true });
        peg(kit, scene, -3.3, 1.5, "#d9730d", 1.05);
        for (const [x, z] of [[-6, -0.9], [-5.6, 0.6], [5.9, -0.7], [5.5, 0.7]]) tree(kit, scene, x, z, 1.7);
        return { y: 1.15, z: 0, wide: 13.6, high: 5.2, up: 0.24, turn: 0.1 };
    },
    // Front end, back end and database as the rooms of a restaurant
    restaurant(kit, scene) {
        const { add, block, look, M, pole } = kit;
        base(kit, scene, 13.4, 4.4, "oak");
        const wall = look("#f3f1ea", 0.9);
        add(scene, block(13.3, 2.5, 0.14, 0.01), wall, 0, 1.25, -2.05);
        for (const x of [-6.6, -2.2, 2.2, 6.6]) add(scene, block(0.14, 2.5, 3.6, 0.01), wall, x, 1.25, -0.3);
        for (const [x, tone] of [[-4.4, "#d9e6e4"], [0, "#d4dbdd"], [4.4, "#eadfcb"]]) add(scene, block(4.24, 0.03, 4, 0.01), look(tone, 0.8), x, 0.01, 0);
        // Dining room
        add(scene, pole(0.95, 0.07), M.walnut, -4.4, 0.95, -0.1);
        add(scene, pole(0.1, 0.9), M.walnut, -4.4, 0.47, -0.1);
        add(scene, pole(0.5, 0.05), M.walnut, -4.4, 0.05, -0.1);
        put(kit, scene, "cup", -4.4, -0.05, { y: 0.98 }).group.scale.setScalar(0.75);
        for (const side of [-1, 1]) {
            const x = -4.4 + side * 1.4;
            add(scene, block(0.62, 0.07, 0.62, 0.02), M.oak, x, 0.55, -0.1);
            add(scene, block(0.07, 0.75, 0.62, 0.02), M.oak, x + side * 0.29, 0.93, -0.1);
            for (const dx of [-0.25, 0.25]) for (const dz of [-0.25, 0.25]) add(scene, pole(0.03, 0.55), M.oak, x + dx, 0.27, -0.1 + dz);
        }
        peg(kit, scene, -5.7, -0.05, "#00857a", 0.95).position.y = 0.58;
        add(scene, block(1.5, 0.85, 0.05, 0.02), M.teal, -4.4, 1.75, -1.95);
        // Kitchen
        add(scene, block(3.5, 0.95, 0.9, 0.03), M.aluminium, 0, 0.48, -1.4);
        for (const [x, r] of [[-1.05, 0.33], [-0.15, 0.26]]) {
            add(scene, pole(r, 0.36), look("#a9552b", 0.3, 0.8), x, 1.15, -1.4);
            add(scene, pole(r + 0.02, 0.04), M.aluminium, x, 1.35, -1.4);
        }
        for (let i = 0; i < 3; i += 1) add(scene, pole(0.27, 0.04), M.porcelain, 1.05, 0.98 + i * 0.05, -1.35);
        add(scene, block(3.2, 0.06, 0.3, 0.01), M.oak, 0, 2.0, -1.85);
        for (let i = 0; i < 6; i += 1) add(scene, pole(0.09, 0.26), [M.teal, M.amber, M.porcelain][i % 3], -1.2 + i * 0.48, 2.16, -1.85);
        const cook = peg(kit, scene, 0.35, 0.05, "#f6f6f2", 1.2);
        add(cook, pole(0.17, 0.16, 0.2), M.white, 0, 1.34, 0);
        // Storeroom
        for (const x of [2.75, 4.4, 6.05]) add(scene, block(0.08, 2.1, 0.75, 0.01), M.walnut, x, 1.05, -1.5);
        for (let row = 0; row < 3; row += 1) {
            add(scene, block(3.4, 0.07, 0.75, 0.01), M.walnut, 4.4, 0.12 + row * 0.7, -1.5);
            for (let i = 0; i < 6; i += 1) {
                const [w, h] = [0.36 + chance(i + row * 7) * 0.08, 0.28 + chance(i * 3 + row) * 0.24];
                add(scene, block(w, h, 0.5, 0.02), [M.amber, look("#c99d68", 0.85), M.teal, M.porcelain][(i * 2 + row) % 4], 3.05 + i * 0.52 + (i > 2 ? 0.1 : 0), 0.155 + row * 0.7 + h / 2, -1.45);
            }
        }
        add(scene, block(0.9, 0.7, 0.7, 0.02), look("#c99d68", 0.85), 5.6, 0.36, 0.3);
        return { y: 0.95, z: -0.2, wide: 13.6, high: 5.4, up: 0.5, turn: 0 };
    },
    // An order goes one way, a coffee comes back
    order(kit, scene) {
        const { add, block, look, M, print, pole } = kit;
        base(kit, scene, 13.4, 4.2);
        add(scene, block(8.2, 0.95, 1.3, 0.03), M.walnut, 0.4, 0.48, -0.1);
        add(scene, block(8.5, 0.1, 1.6, 0.03), M.oak, 0.4, 1, -0.1);
        const top = 1.05;
        const slip = new THREE.Group();
        slip.position.set(-1.9, top, 0.15);
        slip.rotation.x = -0.2;
        scene.add(slip);
        add(scene, block(0.9, 0.12, 0.35, 0.03), M.dark, -1.9, top + 0.05, 0.12);
        print(slip, 1.35, 1.35, (pen, w, h) => {
            pen.fillStyle = "#fffdf6";
            pen.fillRect(0, 0, w, h);
            pen.fillStyle = "#00756b";
            pen.fillRect(0, 0, w, h * 0.22);
            pen.fillStyle = "#fff";
            pen.textAlign = "center";
            pen.font = `800 ${h * 0.14}px ${SANS}`;
            pen.fillText("Order", w / 2, h * 0.165);
            pen.fillStyle = "#10262b";
            pen.font = `700 ${h * 0.17}px ${SANS}`;
            pen.fillText("1 latte,", w / 2, h * 0.52);
            pen.fillText("please", w / 2, h * 0.74);
        }, 0, 0.78, 0, { side: THREE.DoubleSide });
        const cup = put(kit, scene, "cup", 1.7, 0.1, { y: top });
        cup.group.scale.setScalar(1.25);
        const machine = new THREE.Group();
        machine.position.set(3.6, top, -0.2);
        scene.add(machine);
        add(machine, block(1.5, 0.12, 1, 0.03), M.dark, 0, 0.06, 0);
        add(machine, block(1.5, 1.1, 0.45, 0.05), M.aluminium, 0, 0.62, -0.28);
        add(machine, block(1.56, 0.36, 1, 0.07, 5), M.aluminium, 0, 1.2, 0);
        for (const x of [-0.36, 0.36]) {
            add(machine, pole(0.13, 0.14), M.dark, x, 0.96, 0.2);
            add(machine, pole(0.03, 0.5), M.walnut, x, 0.9, 0.5).rotation.x = Math.PI / 2;
        }
        for (let i = 0; i < 4; i += 1) add(machine, pole(0.13, 0.2, 0.15), M.porcelain, -0.5 + i * 0.33, 1.48, 0);
        peg(kit, scene, -4.9, 0.1, "#00857a", 1.95);
        const barista = peg(kit, scene, 5.55, -0.1, "#33474e", 1.95);
        add(barista, block(0.34, 0.52, 0.04, 0.02), M.white, 0, 0.4, 0.27).rotation.x = -0.2;
        return { y: 1.05, z: 0, wide: 13.4, high: 4.6, up: 0.28, turn: 0 };
    },
    // Everybody can read a postcard. A box needs a key.
    postcard(kit, scene) {
        const { add, block, look, M, print } = kit;
        base(kit, scene, 13.4, 4.2, "oak");
        const card = new THREE.Group();
        card.position.set(-3.3, 0, 0.1);
        card.rotation.set(-0.2, 0.12, 0);
        scene.add(card);
        add(card, block(3.7, 2.4, 0.03, 0.01), M.paper, 0, 1.2, 0);
        print(card, 3.6, 2.3, (pen, w, h) => {
            pen.fillStyle = "#fdf8ea";
            pen.fillRect(0, 0, w, h);
            pen.strokeStyle = "#a9b7b7";
            pen.lineWidth = 5;
            pen.stroke(new Path2D(`M${w / 2} ${h * 0.1}V${h * 0.9}M${w * 0.56} ${h * 0.55}H${w * 0.94}M${w * 0.56} ${h * 0.68}H${w * 0.94}M${w * 0.56} ${h * 0.81}H${w * 0.8}`));
            pen.save();
            pen.translate(w * 0.8, h * 0.08);
            drawPhoto(pen, 0, 0, w * 0.15, h * 0.3, "hills");
            pen.restore();
            pen.fillStyle = "#1d3f73";
            pen.font = `italic 600 ${h * 0.115}px "Segoe Print", "Bradley Hand", cursive`;
            pen.fillText("My password", w * 0.05, h * 0.36);
            pen.fillText("is tea123", w * 0.05, h * 0.56);
        }, 0, 1.2, 0.018);
        const box = new THREE.Group();
        box.position.set(3.2, 0, 0);
        box.rotation.y = -0.2;
        scene.add(box);
        add(box, block(3.2, 1.35, 1.9, 0.08, 5), M.teal, 0, 0.69, 0);
        add(box, block(3.3, 0.5, 2, 0.1, 5), M.teal, 0, 1.62, 0);
        for (const x of [-1.2, 1.2]) add(box, block(0.22, 1.9, 2.05, 0.02), look("#0b5c55", 0.4, 0.3), x, 0.96, 0);
        for (const x of [-1.62, 1.62]) for (const z of [-0.95, 0.95]) add(box, new THREE.SphereGeometry(0.09, 16, 12), M.brass, x, 0.1, z);
        const lock = put(kit, box, "padlock", 0, 1.1, { y: 0.72 });
        lock.group.scale.setScalar(1.15);
        return { y: 0.95, z: 0, wide: 12.4, high: 4.6, up: 0.34, turn: 0 };
    },
    // A numbered ticket for a bag, and a cupboard with supplies
    ticket(kit, scene) {
        const { add, block, look, M, print, pole, text } = kit;
        base(kit, scene, 13.4, 4.2);
        add(scene, block(5.6, 0.7, 1.9, 0.03), M.walnut, -3.2, 0.35, 0);
        add(scene, block(5.8, 0.09, 2.1, 0.03), M.oak, -3.2, 0.74, 0);
        const bag = new THREE.Group();
        bag.position.set(-4.35, 0.79, -0.15);
        bag.rotation.y = 0.15;
        scene.add(bag);
        const leather = look("#8c4a22", 0.5, 0, { clearcoat: 0.3 });
        add(bag, block(2.2, 1.45, 0.7, 0.12, 6), leather, 0, 0.73, 0);
        for (const x of [-0.65, 0.65]) add(bag, block(0.16, 1.48, 0.73, 0.03), look("#5f2f13", 0.5), x, 0.73, 0);
        add(bag, new THREE.TorusGeometry(0.3, 0.05, 14, 32, Math.PI), look("#5f2f13", 0.5), 0, 1.44, 0);
        for (const x of [-0.65, 0.65]) add(bag, block(0.22, 0.16, 0.05, 0.02), M.brass, x, 0.95, 0.38);
        const tag = (parent, x, y, z, turn, size) => {
            const group = new THREE.Group();
            group.position.set(x, y, z);
            group.rotation.set(-0.2, turn, 0);
            group.scale.setScalar(size);
            parent.add(group);
            add(group, block(1.1, 0.66, 0.04, 0.04), look("#f2b04a", 0.7), 0, 0.33, 0);
            print(group, 0.9, 0.52, text("27", "#10262b", null, 800, 0.95), 0.05, 0.33, 0.024, { transparent: true });
            add(group, pole(0.05, 0.05), M.dark, -0.44, 0.33, 0).rotation.x = Math.PI / 2;
        };
        tag(bag, 0.25, 0.32, 0.44, 0, 0.62);
        tag(scene, -1.6, 0.79, 0.35, -0.12, 1.5);
        const shelf = put(kit, scene, "shelf", 3.4, 0);
        shelf.group.scale.setScalar(1.9);
        for (const [x, z] of [[6, -0.9], [0.4, -1.2]]) tree(kit, scene, x, z, 1.8);
        return { y: 1.15, z: 0, wide: 12.8, high: 4.7, up: 0.3, turn: 0 };
    },
    // The same house, with one more language each time
    houses(kit, scene) {
        base(kit, scene, 13.4, 4.2);
        const { add, block, look, M } = kit;
        const plain = { wall: "#f4f4f0", roof: "#f4f4f0", door: "#eceeea", pane: "#e3e8e7" };
        const painted = { wall: "#f0d9ae", roof: "#a8502b", door: "#00756b", pane: "#7fa3ad" };
        house(kit, scene, -4.4, plain);
        house(kit, scene, 0, painted);
        const alive = house(kit, scene, 4.4, { ...painted, pane: "#ffd98a", light: true });
        add(alive, new THREE.SphereGeometry(0.1, 20, 14), new THREE.MeshBasicMaterial({ color: "#ffdf9a" }), 0, 1.22, 1.02);
        add(alive, block(0.3, 0.7, 0.3, 0.02), look("#8d4426", 0.8), 0.62, 2.35, -0.3);
        for (let i = 0; i < 4; i += 1) add(alive, new THREE.SphereGeometry(0.13 + i * 0.05, 18, 14), look("#ffffff", 1, 0, { transparent: true, opacity: 0.75 - i * 0.13 }), 0.66 + i * 0.13, 2.85 + i * 0.27, -0.3, false);
        for (const x of [0, 4.4]) {
            for (const dx of [-0.72, 0.72]) {
                add(scene, block(0.6, 0.14, 0.2, 0.02), M.walnut, x + dx, 0.5, 1.02);
                for (let i = 0; i < 4; i += 1) add(scene, new THREE.SphereGeometry(0.075, 14, 10), i % 2 ? M.red : M.leaf, x + dx - 0.21 + i * 0.14, 0.6, 1.03);
            }
            add(scene, block(0.62, 0.03, 1.1, 0.01), look("#c9b38c", 0.9), x, 0.01, 1.5);
            tree(kit, scene, x - 1.75, 0.9, 1.35);
        }
        peg(kit, scene, 5.5, 1.35, "#00857a", 0.75);
        return { y: 1.2, z: 0, wide: 13.4, high: 4.9, up: 0.3, turn: 0.08 };
    },
    // Sign, building and goods: domain, hosting and files
    shop(kit, scene) {
        const { add, block, look, M, print, text } = kit;
        base(kit, scene, 13.4, 4.2);
        add(scene, block(13.42, 0.04, 1.2, 0.01), look("#c9cfce", 0.95), 0, 0.01, 1.35);
        for (const [x, tone, h] of [[-4.7, "#d3dcdc", 2.1], [4.7, "#dcd6cc", 2.4]]) {
            add(scene, block(2.9, h, 1.8, 0.02), look(tone, 0.85), x, h / 2, -0.7);
            for (const dx of [-0.75, 0.75]) add(scene, block(0.7, 0.8, 0.05, 0.01), look("#5d757c", 0.2, 0, { clearcoat: 1 }), x + dx, 1.15, 0.21);
        }
        add(scene, block(6, 3.1, 2.1, 0.02), look("#efe2cb", 0.85), 0, 1.55, -0.6);
        add(scene, block(6.2, 0.14, 2.3, 0.02), M.oak, 0, 3.15, -0.6);
        add(scene, block(4.4, 0.62, 0.12, 0.03), M.teal, 0, 2.62, 0.5);
        print(scene, 4, 0.5, text("cafe.example", "#fff"), 0, 2.62, 0.565, { transparent: true });
        for (let i = 0; i < 14; i += 1) add(scene, block(0.4, 0.05, 0.85, 0.01), i % 2 ? M.white : M.teal, -2.6 + i * 0.4, 2.03, 0.82).rotation.x = 0.42;
        add(scene, block(3.5, 1.5, 0.08, 0.02), M.oak, -0.9, 1.05, 0.45);
        add(scene, block(3.3, 1.3, 0.1, 0.01), look("#33474e", 0.3), -0.9, 1.05, 0.455);
        [["index.html", "#00857a"], ["style.css", "#d9730d"], ["latte.jpg", "#4f6d7f"]].forEach(([name, color], i) => {
            print(scene, 0.86, 1.06, (pen, w, h) => {
                pen.fillStyle = "#fffdf6";
                pen.fillRect(0, 0, w, h);
                pen.fillStyle = color;
                pen.fillRect(0, 0, w, h * 0.28);
                if (i === 2) drawPhoto(pen, w * 0.1, h * 0.34, w * 0.8, h * 0.6, "latte");
                else for (let k = 0; k < 4; k += 1) { pen.fillStyle = "#b9c6c7"; pen.fillRect(w * 0.12, h * (0.4 + k * 0.13), w * (k % 2 ? 0.5 : 0.74), h * 0.05); }
                pen.fillStyle = "#fff";
                pen.textAlign = "center";
                pen.font = `700 ${h * 0.135}px ${SANS}`;
                pen.fillText(name, w / 2, h * 0.19);
            }, -1.98 + i * 1.08, 1.05, 0.512);
        });
        add(scene, block(1, 1.75, 0.08, 0.02), M.walnut, 1.95, 0.88, 0.46);
        add(scene, block(0.7, 0.8, 0.09, 0.01), look("#4b636a", 0.12, 0, { clearcoat: 1 }), 1.95, 1.2, 0.462);
        print(scene, 0.55, 0.24, text("Open", "#10262b", "#fffdf6"), 1.95, 1.15, 0.515);
        peg(kit, scene, 3.2, 1.3, "#d9730d", 1.1);
        peg(kit, scene, 4.1, 1.5, "#33474e", 1.0);
        for (const [x, z] of [[-6.2, 0.75], [6.2, 0.75], [-3.4, 1.05]]) tree(kit, scene, x, z, 1.6);
        return { y: 1.4, z: 0, wide: 13.4, high: 5, up: 0.22, turn: -0.06 };
    },
};

function makePicture(name) {
    const canvas = document.createElement("canvas");
    const renderer = createRenderer(canvas);
    renderer.setSize(W, H, false);
    const scene = new THREE.Scene();
    addDaylight(scene, renderer, { shadow: 4096, reach: 8.5 });
    const view = pictures[name](createKit(renderer), scene);
    const camera = new THREE.PerspectiveCamera(20, W / H, 0.5, 120);
    const distance = Math.max(view.high, view.wide / camera.aspect) / (2 * Math.tan(camera.fov * Math.PI / 360));
    camera.position.set(-Math.sin(view.turn) * Math.cos(view.up) * distance, view.y + Math.sin(view.up) * distance, view.z + Math.cos(view.turn) * Math.cos(view.up) * distance);
    camera.lookAt(0, view.y, view.z);
    renderer.render(scene, camera);
    return canvas.toDataURL("image/webp", 0.86);
}

const result = document.querySelector("#result");
for (const name of Object.keys(pictures)) {
    const button = make("button", { type: "button", textContent: name });
    button.addEventListener("click", () => {
        result.src = makePicture(name);
        result.alt = name;
    });
    document.querySelector("#list").append(button, " ");
}
