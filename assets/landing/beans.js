// The physics of the coffee beans: they fall, roll, push each other and come to rest.
// Each bean is an ellipsoid (a ball with three different radii). cafe.js draws them.

function makeBeans(count, { x: pileX, z: pileZ }) {
    const RADII = [0.132, 0.062, 0.092];
    const GRAVITY = 24;
    const STEP = 1 / 180;
    const SPIN = 230; // how easily a bean starts to turn
    const GRIP = 0.45; // friction
    const REACH = 0.17; // size of the pointer

    const list = Array.from({ length: count }, (_, i) => {
        // Most beans fall on one small pile. The others land around it.
        const inPile = i < count * 0.7;
        const far = inPile ? Math.sqrt(chance(i + 1)) * 0.34 : 0.5 + chance(i + 1) * 0.75;
        const turn = i * 2.4 + chance(i + 2);
        const bean = {
            at: [pileX + Math.cos(turn) * far * 1.15, 0.3 + (inPile ? i * 0.085 : chance(i + 8) * 0.9), pileZ + Math.sin(turn) * far * 0.8],
            speed: [0, 0, 0],
            spin: [chance(i + 4) * 8 - 4, chance(i + 5) * 8 - 4, chance(i + 7) * 8 - 4],
            turn: [chance(i + 3) - 0.5, chance(i + 6) - 0.5, chance(i + 9) - 0.5, chance(i + 10) - 0.5],
            axes: new Float64Array(9), // where the three radii point
            shape: new Float64Array(6), // the ellipsoid as a matrix: xx, xy, xz, yy, yz, zz
        };
        if (Math.hypot(bean.at[0], bean.at[2]) < 1.35) bean.at[0] += 0.7;
        place(bean);
        return bean;
    });

    function place(bean) {
        const long = Math.hypot(...bean.turn);
        const [x, y, z, w] = bean.turn = bean.turn.map((n) => n / long);
        const a = bean.axes;
        a[0] = 1 - 2 * (y * y + z * z); a[1] = 2 * (x * y + z * w); a[2] = 2 * (x * z - y * w);
        a[3] = 2 * (x * y - z * w); a[4] = 1 - 2 * (x * x + z * z); a[5] = 2 * (y * z + x * w);
        a[6] = 2 * (x * z + y * w); a[7] = 2 * (y * z - x * w); a[8] = 1 - 2 * (x * x + y * y);
        const s = bean.shape.fill(0);
        for (let i = 0; i < 3; i += 1) {
            const size = RADII[i] ** 2;
            const [p, q, r] = [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]];
            s[0] += size * p * p; s[1] += size * p * q; s[2] += size * p * r;
            s[3] += size * q * q; s[4] += size * q * r; s[5] += size * r * r;
        }
    }
    const times = (s, x, y, z) => [s[0] * x + s[1] * y + s[2] * z, s[1] * x + s[3] * y + s[4] * z, s[2] * x + s[4] * y + s[5] * z];

    // Contacts of this step. "other" is a second bean, or nothing. "moving" is the speed of the pointer.
    let contacts = [];
    function touch(bean, nx, ny, nz, depth, arm, other = null, otherArm = null, moving = null) {
        contacts.push({ bean, n: [nx, ny, nz], depth, arm, other, otherArm, moving, sum: 0 });
    }
    // A bean against a point on something that does not move. (nx, ny, nz) points to the bean.
    function against(bean, nx, ny, nz, gap, moving) {
        const p = times(bean.shape, nx, ny, nz);
        const reach = Math.sqrt(nx * p[0] + ny * p[1] + nz * p[2]);
        if (reach > gap) touch(bean, nx, ny, nz, reach - gap, p.map((n) => -n / reach), null, null, moving);
    }

    function betweenBeans(one, two) {
        const [dx, dy, dz] = [two.at[0] - one.at[0], two.at[1] - one.at[1], two.at[2] - one.at[2]];
        if (dx * dx + dy * dy + dz * dz > 0.07) return;
        // Solve (shape one + shape two) * v = d. Then v points through the place where they touch.
        const [a, b, c, d, e, f] = one.shape.map((n, i) => n + two.shape[i]);
        const [A, B, C] = [d * f - e * e, c * e - b * f, b * e - c * d];
        const all = a * A + b * B + c * C;
        const v = [
            (A * dx + B * dy + C * dz) / all,
            (B * dx + (a * f - c * c) * dy + (b * c - a * e) * dz) / all,
            (C * dx + (b * c - a * e) * dy + (a * d - b * b) * dz) / all,
        ];
        const toward = v[0] * dx + v[1] * dy + v[2] * dz;
        if (toward >= 2 || toward < 1e-9) return;
        const long = Math.hypot(...v);
        const depth = (Math.sqrt(2 / toward) - 1) * (toward / long);
        const arm = times(one.shape, ...v);
        touch(two, v[0] / long, v[1] / long, v[2] / long, depth, [arm[0] - dx, arm[1] - dy, arm[2] - dz], one, arm);
    }

    function betweenBox(bean, { x, z, turn, w, h, d, low }) {
        const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
        const [ox, oz] = [bean.at[0] - x, bean.at[2] - z];
        const [lx, lz] = [ox * cos - oz * sin, ox * sin + oz * cos];
        const [px, py, pz] = [clamp(lx, -w / 2, w / 2), clamp(bean.at[1], low, low + h), clamp(lz, -d / 2, d / 2)];
        let [gx, gy, gz] = [lx - px, bean.at[1] - py, lz - pz];
        let gap = Math.hypot(gx, gy, gz);
        if (gap > 0.14) return;
        if (gap < 1e-4) { [gx, gy, gz] = [0, 1, 0]; gap = 1; against(bean, 0, 1, 0, 0); return; }
        against(bean, (gx * cos + gz * sin) / gap, gy / gap, (gz * cos - gx * sin) / gap, gap);
    }

    // The saucer: a rim to bump into, and a surface to lie on
    const RIM = 1.045;
    function betweenSaucer(bean) {
        const [x, y, z] = bean.at;
        const far = Math.hypot(x, z) || 1e-6;
        if (far > RIM + 0.14 || y > 0.35) return;
        if (far > RIM) {
            const [out, up] = [far - RIM, Math.max(0, y - 0.15)];
            const gap = Math.hypot(out, up) || 1e-6;
            against(bean, (x / far) * (out / gap), up / gap, (z / far) * (out / gap), gap);
        } else if (y < 0.1) against(bean, x / far, 0, z / far, far - RIM);
        else {
            against(bean, 0, 1, 0, y - mix(0.06, 0.155, clamp((far - 0.55) / 0.5)));
            against(bean, x / far, 0, z / far, far - 0.45); // the cup
        }
    }

    function step(solid, finger) {
        contacts = [];
        for (const [i, bean] of list.entries()) {
            bean.speed[1] -= GRAVITY * STEP;
            // Far from the pile, beans slowly turn back, so that they are never lost.
            const [ox, oz] = [bean.at[0] - pileX, bean.at[2] - pileZ];
            const far = Math.hypot(ox, oz);
            if (far > 1.7) {
                bean.speed[0] -= (ox / far) * (far - 1.7) * 60 * STEP;
                bean.speed[2] -= (oz / far) * (far - 1.7) * 60 * STEP;
            }
            against(bean, 0, 1, 0, bean.at[1]);
            for (const box of solid.boxes) betweenBox(bean, box);
            if (solid.saucer) betweenSaucer(bean);
            if (finger) {
                const [dx, dy, dz] = [bean.at[0] - finger.x, bean.at[1] - 0.08, bean.at[2] - finger.z];
                const gap = Math.hypot(dx, dy, dz);
                if (gap < REACH + 0.14 && gap > 1e-4) against(bean, dx / gap, dy / gap, dz / gap, gap - REACH, finger.speed);
            }
            for (let j = i + 1; j < list.length; j += 1) betweenBeans(bean, list[j]);
        }

        for (let round = 0; round < 6; round += 1) {
            for (const contact of contacts) {
                const { bean, n, arm, other, otherArm, moving } = contact;
                const speedAt = (b, r) => [
                    b.speed[0] + b.spin[1] * r[2] - b.spin[2] * r[1],
                    b.speed[1] + b.spin[2] * r[0] - b.spin[0] * r[2],
                    b.speed[2] + b.spin[0] * r[1] - b.spin[1] * r[0],
                ];
                const v = speedAt(bean, arm);
                const w = other ? speedAt(other, otherArm) : moving;
                if (w) for (let k = 0; k < 3; k += 1) v[k] -= w[k];
                const into = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
                if (round === 0) contact.bounce = into < -0.6 ? -into * 0.22 : 0;

                const weight = (dir) => {
                    const turned = (r) => ((r[1] * dir[2] - r[2] * dir[1]) ** 2 + (r[2] * dir[0] - r[0] * dir[2]) ** 2 + (r[0] * dir[1] - r[1] * dir[0]) ** 2) * SPIN;
                    return 1 + turned(arm) + (other ? 1 + turned(otherArm) : 0);
                };
                const hit = (dir, size) => {
                    const apply = (b, r, s) => {
                        for (let k = 0; k < 3; k += 1) b.speed[k] += dir[k] * s;
                        b.spin[0] += (r[1] * dir[2] - r[2] * dir[1]) * s * SPIN;
                        b.spin[1] += (r[2] * dir[0] - r[0] * dir[2]) * s * SPIN;
                        b.spin[2] += (r[0] * dir[1] - r[1] * dir[0]) * s * SPIN;
                    };
                    apply(bean, arm, size);
                    if (other) apply(other, otherArm, -size);
                };
                const apart = Math.min(Math.max(contact.depth - 0.002, 0) * 0.15 / STEP, 1.5);
                const before = contact.sum;
                contact.sum = Math.max(0, before + (Math.max(contact.bounce, apart) - into) / weight(n));
                hit(n, contact.sum - before);

                const slide = [v[0] - into * n[0], v[1] - into * n[1], v[2] - into * n[2]];
                const fast = Math.hypot(...slide);
                if (fast > 1e-5) {
                    const dir = slide.map((s) => s / fast);
                    hit(dir, -Math.min(fast / weight(dir), GRIP * contact.sum * 0.4));
                }
            }
        }

        const touching = new Set(contacts.flatMap(({ bean, other }) => [bean, other]));
        for (const bean of list) {
            // Beans are not round, so they stop rolling soon.
            const calmSpin = 1 - (touching.has(bean) ? 5 : 0.3) * STEP;
            const calmSpeed = 1 - (touching.has(bean) ? 1.2 : 0) * STEP;
            const { at, speed, spin, turn: [x, y, z, w] } = bean;
            for (let k = 0; k < 3; k += 1) {
                spin[k] = clamp(spin[k] * calmSpin, -30, 30);
                speed[k] = clamp(speed[k] * calmSpeed, -9, 9);
                at[k] += speed[k] * STEP;
            }
            const half = STEP / 2;
            bean.turn = [
                x + (spin[0] * w + spin[1] * z - spin[2] * y) * half,
                y + (spin[1] * w + spin[2] * x - spin[0] * z) * half,
                z + (spin[2] * w + spin[0] * y - spin[1] * x) * half,
                w - (spin[0] * x + spin[1] * y + spin[2] * z) * half,
            ];
            place(bean);
        }
    }

    let quiet = 0; // seconds without real movement
    let left = 0; // time that is not calculated yet
    let last = null; // the pointer in the previous picture
    const near = (x, z, far) => list.some(({ at }) => Math.hypot(at[0] - x, at[2] - z) < far);

    const beans = {
        list,
        wake() { quiet = 0; },
        // Returns true while something moves. Beans at rest cost nothing.
        move(seconds, pointer, solid) {
            let finger = null;
            if (pointer && seconds > 0) {
                const [dx, dz] = last ? [pointer.x - last.x, pointer.z - last.z] : [0, 0];
                const moved = Math.hypot(dx, dz);
                if (moved > 0.002 && near(pointer.x, pointer.z, REACH + 0.3)) quiet = 0;
                const limit = moved > 0.8 ? 0 : Math.min(1, 5 / (moved / seconds || 1));
                finger = { x: pointer.x, z: pointer.z, speed: [(dx / seconds) * limit, 0, (dz / seconds) * limit] };
            }
            last = pointer && { x: pointer.x, z: pointer.z };
            if (quiet > 0.5) return false;
            left = Math.min(left + seconds, 0.05);
            while (left >= STEP) {
                step(solid, finger);
                left -= STEP;
            }
            const still = list.every(({ speed, spin }) => Math.hypot(...speed) < 0.09 && Math.hypot(...spin) < 0.9);
            quiet = still ? quiet + seconds : 0;
            return true;
        },
        // A tap on the counter makes the nearest beans jump.
        hop({ x, z }) {
            for (const [i, { at, speed, spin }] of list.entries()) {
                const [dx, dz] = [at[0] - x, at[2] - z];
                const far = Math.hypot(dx, dz) + 0.05;
                if (far > 0.55) continue;
                const power = 1 - far / 0.6;
                speed[0] += (dx / far) * power * 1.6;
                speed[1] += 2 + power * 2.6;
                speed[2] += (dz / far) * power * 1.6;
                for (let k = 0; k < 3; k += 1) spin[k] += (chance(i + k * 7 + at[0]) - 0.5) * 24 * power;
                quiet = 0;
            }
        },
        // Skip the fall, for visitors who do not want movement.
        settle(solid) {
            for (let i = 0; i < 540; i += 1) step(solid, null);
            quiet = 1;
        },
    };
    return beans;
}
