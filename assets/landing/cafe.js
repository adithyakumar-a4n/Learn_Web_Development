// Builds the 3D café counter for the first page.
// landing.js moves the camera and connects the counter to the code that visitors change.

const mix = (from, to, amount) => from + (to - from) * amount;
const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const chance = (seed) => { const n = Math.sin(seed * 127.1) * 43758.5453; return n - Math.floor(n); };

const NOISE = `
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
    }
    float fbm(vec2 p) {
        float sum = 0.0, size = 0.5;
        for (int i = 0; i < 5; i++) { sum += size * noise(p); p = p * 2.03 + 17.1; size *= 0.5; }
        return sum;
    }`;

// Draws a picture with the graphics card once, for example the grain of the wood.
function bake(renderer, width, height, code, wrap = THREE.RepeatWrapping) {
    const target = new THREE.WebGLRenderTarget(width, height, {
        type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: wrap, wrapT: wrap,
    });
    target.texture.anisotropy = 8;
    const material = new THREE.ShaderMaterial({
        depthTest: false,
        toneMapped: false,
        vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
        fragmentShader: `varying vec2 at; ${NOISE} ${code}`,
    });
    const scene = new THREE.Scene();
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
    renderer.setRenderTarget(target);
    renderer.render(scene, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1));
    renderer.setRenderTarget(null);
    material.dispose();
    return target.texture;
}

// The coffee is a small picture that flows. Each point stores its speed (red, green)
// and how much milk it has (blue). Left alone, the milk slowly returns to the drawn art.
function buildSurface(renderer) {
    const size = 256;
    const options = { type: THREE.HalfFloatType, depthBuffer: false };
    let now = new THREE.WebGLRenderTarget(size, size, options);
    let next = new THREE.WebGLRenderTarget(size, size, options);

    const artCanvas = document.createElement("canvas");
    artCanvas.width = artCanvas.height = 512;
    const art = new THREE.CanvasTexture(artCanvas);

    const drawings = {
        plain() {},
        code(pen) {
            pen.lineWidth = 30;
            pen.stroke(new Path2D("M-82 -66 L-152 0 L-82 66 M82 -66 L152 0 L82 66 M30 -96 L-30 96"));
        },
        // A leaf: milk poured from side to side, then one line through the middle
        leaf(pen) {
            for (let i = 0; i < 8; i += 1) {
                const y = 130 - i * 34;
                const wide = 165 * Math.sin(((i + 1.6) / 10) * Math.PI) + 8;
                const thick = 25 - i;
                pen.beginPath();
                pen.moveTo(-wide, y - 66);
                pen.bezierCurveTo(-wide * 0.95, y - 5, -wide * 0.3, y + 14, 0, y + 24);
                pen.bezierCurveTo(wide * 0.3, y + 14, wide * 0.95, y - 5, wide, y - 66);
                pen.bezierCurveTo(wide * 0.8, y - 5 - thick, wide * 0.3, y + 12 - thick, 0, y + 24 - thick);
                pen.bezierCurveTo(-wide * 0.3, y + 12 - thick, -wide * 0.8, y - 5 - thick, -wide, y - 66);
                pen.fill();
            }
            pen.fill(new Path2D("M0 -118 C-20 -132 -48 -150 -42 -176 C-36 -200 -8 -196 0 -176 C8 -196 36 -200 42 -176 C48 -150 20 -132 0 -118 Z"));
            pen.strokeStyle = "#000";
            pen.lineWidth = 6;
            pen.stroke(new Path2D("M0 -120 L0 178"));
        },
        foam(pen) {
            pen.beginPath();
            pen.arc(6, -4, 188, 0, 7);
            pen.fill();
            pen.fillStyle = "rgb(0 0 0 / 40%)"; // cocoa
            for (let i = 0; i < 700; i += 1) {
                const far = 165 * Math.sqrt(chance(i + 2));
                pen.beginPath();
                pen.arc(Math.cos(i * 2.4) * far + 14, Math.sin(i * 2.4) * far, 0.8 + chance(i) * 2.2, 0, 7);
                pen.fill();
            }
        },
        crema(pen) { spots(pen, 160, 0.16, 6, 34); },
        bubbles(pen) { spots(pen, 420, 0.5, 2, 9); },
    };
    function spots(pen, many, alpha, small, large) {
        pen.globalAlpha = alpha;
        for (let i = 0; i < many; i += 1) {
            const far = 240 * chance(i + 4) ** 0.4;
            pen.beginPath();
            pen.arc(Math.cos(i * 2.4) * far, Math.sin(i * 2.4) * far, mix(small, large, chance(i + 8) ** 2), 0, 7);
            pen.fill();
        }
    }
    function drawArt(name) {
        const pen = artCanvas.getContext("2d");
        pen.reset();
        pen.fillStyle = "#000";
        pen.fillRect(0, 0, 512, 512);
        pen.translate(256, 256);
        pen.fillStyle = pen.strokeStyle = "#fff";
        pen.lineCap = pen.lineJoin = "round";
        pen.filter = name === "foam" ? "blur(2px)" : "blur(3px)";
        drawings[name](pen);
        art.needsUpdate = true;
    }
    drawArt("code");

    const uniforms = {
        now: { value: null },
        art: { value: art },
        heal: { value: 1 },
        from: { value: new THREE.Vector2() },
        to: { value: new THREE.Vector2() },
        push: { value: new THREE.Vector2() },
        pour: { value: 0 },
    };
    const material = new THREE.ShaderMaterial({
        uniforms,
        depthTest: false,
        toneMapped: false,
        vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
        fragmentShader: `
            varying vec2 at;
            uniform sampler2D now, art;
            uniform float heal, pour;
            uniform vec2 from, to, push;
            const float P = 1.0 / ${size}.0;
            vec4 look(vec2 p) { return texture2D(now, p); }
            void main() {
                vec4 here = look(at - look(at).xy);
                vec2 l = look(at - vec2(P, 0.0)).xy, r = look(at + vec2(P, 0.0)).xy;
                vec2 b = look(at - vec2(0.0, P)).xy, t = look(at + vec2(0.0, P)).xy;
                vec2 lb = look(at - P).xy, rt = look(at + P).xy;
                vec2 lt = look(at + vec2(-P, P)).xy, rb = look(at + vec2(P, -P)).xy;
                vec2 v = here.xy;
                // Keep the flow from piling up in one place, and calm it down.
                vec2 swirl = vec2(l.x + r.x - 2.0 * v.x + (lb.y + rt.y - lt.y - rb.y) * 0.25,
                                  b.y + t.y - 2.0 * v.y + (lb.x + rt.x - lt.x - rb.x) * 0.25);
                v += swirl * 0.22 + (l + r + b + t - 4.0 * v) * 0.06;
                v *= 0.982;
                // The spoon or the milk moves from one point to another.
                vec2 path = to - from;
                float along = clamp(dot(at - from, path) / max(dot(path, path), 1e-6), 0.0, 1.0);
                float d = length(at - from - path * along);
                v += push * exp(-d * d / 0.0035);
                float milk = here.z + pour * exp(-d * d / 0.0011);
                milk = mix(milk, texture2D(art, at).r, heal);
                float edge = 1.0 - smoothstep(0.44, 0.5, length(at - 0.5));
                gl_FragColor = vec4(v * edge, clamp(milk, 0.0, 1.0), 1.0);
            }`,
    });
    const scene = new THREE.Scene();
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const surface = {
        drawArt,
        heal: 1, // 1: show the art at once. Small numbers: return to it slowly.
        texture: () => now.texture,
        stroke(from, to, pour) {
            uniforms.from.value.copy(from);
            uniforms.to.value.copy(to);
            uniforms.push.value.copy(to).sub(from).multiplyScalar(pour ? 0.08 : 0.32).clampLength(0, pour ? 0.004 : 0.02);
            uniforms.pour.value = pour;
        },
        flow() {
            uniforms.now.value = now.texture;
            uniforms.heal.value = surface.heal;
            renderer.setRenderTarget(next);
            renderer.render(scene, camera);
            renderer.setRenderTarget(null);
            [now, next] = [next, now];
            uniforms.push.value.set(0, 0);
            uniforms.pour.value = 0;
            uniforms.from.value.copy(uniforms.to.value);
        },
    };
    return surface;
}

// A dim café with a tall window on the left. Only the reflections show it.
function buildRoom() {
    const room = new THREE.Scene();
    const panel = (color, light, [w, h, d], [x, y, z]) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(light), side: THREE.DoubleSide }));
        mesh.position.set(x, y, z);
        room.add(mesh);
    };
    panel("#aaa297", 1.05, [24, 12, 24], [0, 3, 0]);
    panel("#4a3526", 1.0, [24, 0.2, 24], [0, -2, 0]);
    for (let i = 0; i < 3; i += 1) for (let j = 0; j < 2; j += 1) panel("#eef4ff", 11, [0.1, 3, 2.5], [-10, 2 + j * 3.3, -1 + i * 2.9]);
    for (let i = 0; i < 3; i += 1) panel("#ffcf94", 14, [1.1, 0.1, 1.1], [-3 + i * 4, 8.6, 3]);
    panel("#f4ede2", 3.2, [15, 5, 0.1], [3, 4.5, 11]);
    panel("#f4ede2", 2.2, [0.1, 5, 9], [11, 3.5, 2]);
    return room;
}

async function buildCafe(canvas, { calm, narrow }) {
    // Long work is done in parts, so that the page can react in between.
    const pause = () => new Promise((done) => { setTimeout(done); });

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false; // draw() asks for new shadows when something has moved
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const small = Math.min(screen.width, screen.height) < 600; // phones get a lighter version

    const scene = new THREE.Scene();
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(buildRoom(), 0.015).texture;
    const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 60);

    // Daylight from the window. Several lights close together make the edge of a shadow
    // sharp near the thing and soft further away, as a real window does.
    const LIGHTS = small ? 2 : 4;
    const suns = Array.from({ length: LIGHTS }, (_, i) => {
        const sun = new THREE.DirectionalLight("#fff0d8", 1);
        const turn = (i / LIGHTS) * Math.PI * 2 + 0.6;
        sun.position.set(-6.4 + Math.cos(turn) * 0.42, 7.4 + Math.sin(turn) * 0.42, 3.4 - Math.cos(turn) * 0.42);
        sun.castShadow = true;
        sun.shadow.mapSize.setScalar(small ? 1024 : 1536);
        sun.shadow.radius = 4;
        sun.shadow.normalBias = 0.025;
        sun.shadow.bias = -0.0006;
        Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6.5, bottom: -5, near: 1, far: 24 });
        scene.add(sun);
        return sun;
    });
    const lamp = new THREE.SpotLight("#ffbd78", 0, 16, 0.62, 0.85, 1.6);
    lamp.position.set(1.4, 7.2, 1.4);
    lamp.target.position.set(0.2, 0.4, -1.8);
    lamp.castShadow = true;
    lamp.shadow.mapSize.setScalar(1024);
    lamp.shadow.radius = 2.5;
    lamp.shadow.normalBias = 0.05;
    lamp.shadow.bias = -0.002;
    scene.add(lamp, lamp.target);

    // Every material can show its finished look or plain white plaster.
    // Plaster below "low" and above "high": scrolling moves the two levels.
    const levels = { low: { value: -9 }, high: { value: 99 } };
    function finish(material, extra = null, uniforms = {}) {
        material.onBeforeCompile = (shader) => {
            Object.assign(shader.uniforms, levels, uniforms);
            shader.vertexShader = shader.vertexShader
                .replace("#include <common>", "#include <common>\nvarying vec3 vAt;")
                .replace("#include <project_vertex>", `#include <project_vertex>
                    vec4 inWorld = vec4(transformed, 1.0);
                    #ifdef USE_INSTANCING
                        inWorld = instanceMatrix * inWorld;
                    #endif
                    vAt = (modelMatrix * inWorld).xyz;`);
            shader.fragmentShader = shader.fragmentShader
                .replace("#include <common>", `#include <common>\nvarying vec3 vAt; uniform float low, high; float raw; ${NOISE}\n${Object.keys(uniforms).map((name) => (name === "sim" ? "uniform sampler2D sim;" : `uniform vec3 ${name};`)).join("\n")}`)
                .replace("#include <map_fragment>", `#include <map_fragment>\n${extra ?? ""}`)
                .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
                    raw = 0.0;
                    if (low > -5.0 || high < 90.0) {
                        float level = vAt.y + (noise(vAt.xz * 5.0 + vAt.y * 3.0) - 0.5) * 0.12;
                        raw = max(1.0 - smoothstep(low - 0.03, low + 0.03, level), smoothstep(high - 0.03, high + 0.03, level));
                    }
                    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.72, 0.735, 0.75), raw);
                    roughnessFactor = mix(roughnessFactor, 0.95, raw);
                    metalnessFactor *= 1.0 - raw;`)
                .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, raw * 0.75));")
                .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1.0 - raw;")
                .replace("#include <lights_physical_fragment>", `#include <lights_physical_fragment>
                    #ifdef USE_CLEARCOAT
                        material.clearcoat *= 1.0 - raw;
                    #endif`);
        };
        material.customProgramCacheKey = () => extra ?? "finish";
        return material;
    }

    await pause();
    const quality = small ? 1 : 2;
    const grain = bake(renderer, 1024 * quality, 512 * quality, `
        void main() {
            vec2 p = at * vec2(20.0, 10.0);
            float plank = floor(p.y / 2.5);
            p.x += hash(vec2(plank, 3.0)) * 40.0;
            float bend = fbm(p * vec2(0.16, 0.7) + plank * 9.0);
            float rings = fbm(vec2(p.x * 0.12, p.y * 2.2 + bend * 5.0) + plank * 5.0);
            float lines = fbm(vec2(p.x * 0.8, p.y * 34.0 + bend * 12.0));
            float pores = smoothstep(0.55, 0.9, noise(vec2(p.x * 9.0, p.y * 120.0)));
            vec3 wood = mix(vec3(0.058, 0.032, 0.02), vec3(0.15, 0.084, 0.05), smoothstep(0.22, 0.78, rings * 0.7 + lines * 0.3));
            wood *= mix(0.82, 1.15, hash(vec2(plank, 7.0))) * (1.0 - pores * 0.22);
            float gap = smoothstep(0.0, 0.02, abs(fract(p.y / 2.5 + 0.5) - 0.5) * 2.5);
            gl_FragColor = vec4(wood * mix(0.25, 1.0, gap), 1.0);
        }`, THREE.MirroredRepeatWrapping);
    const worn = bake(renderer, 512, 512, `
        void main() {
            vec2 p = at * 8.0;
            gl_FragColor = vec4(1.0, 0.62 + 0.38 * fbm(p * vec2(0.8, 3.0)), 0.0, 1.0);
        }`, THREE.MirroredRepeatWrapping);
    // Handmade tiles: each one leans a little differently, so each one reflects the window differently.
    const TILES = `
        const vec2 MANY = vec2(6.0, 12.0);
        vec2 tile(vec2 uv, out vec2 inside) {
            vec2 p = uv * MANY;
            p.x += mod(floor(p.y), 2.0) * 0.5;
            inside = fract(p);
            return mod(floor(p), MANY);
        }
        float height(vec2 uv) {
            vec2 p, id = tile(uv, p);
            vec2 side = min(p, 1.0 - p) * vec2(1.0, 0.5);
            float body = smoothstep(0.012, 0.05, min(side.x, side.y));
            vec2 lean = vec2(hash(id + 3.0), hash(id + 8.0)) - 0.5;
            return body * (1.0 + dot(p - 0.5, lean) * 0.2 + (noise(p * vec2(4.0, 2.0) + id * 13.0) - 0.5) * 0.16);
        }`;
    const tileColor = bake(renderer, 512 * quality, 512 * quality, `${TILES}
        void main() {
            vec2 p, id = tile(at, p);
            float body = smoothstep(0.35, 0.7, height(at));
            float shade = mix(0.62, 1.12, hash(id + 1.0)) * mix(0.8, 1.15, noise(p * vec2(5.0, 3.0) + id * 7.0));
            // Red: brightness of the glaze. Green: 1 on a tile, 0 in the joint between tiles.
            gl_FragColor = vec4(shade, body, 0.0, 1.0);
        }`);
    const tileNormal = bake(renderer, 512 * quality, 512 * quality, `${TILES}
        void main() {
            float e = 1.0 / 512.0;
            vec2 slope = vec2(height(at + vec2(e, 0.0)) - height(at - vec2(e, 0.0)), height(at + vec2(0.0, e)) - height(at - vec2(0.0, e)));
            gl_FragColor = vec4(normalize(vec3(-slope * 5.0, 1.0)) * 0.5 + 0.5, 1.0);
        }`);
    const brushed = bake(renderer, 512, 512, `
        void main() { gl_FragColor = vec4(1.0, 0.72 + 0.4 * fbm(at * vec2(3.0, 260.0)), 1.0, 1.0); }`);
    const rough = bake(renderer, 512, 512, `
        void main() { float n = fbm(at * 26.0) * 0.6 + noise(at * 150.0) * 0.4; gl_FragColor = vec4(vec3(n), 1.0); }`, THREE.MirroredRepeatWrapping);

    await pause();

    // Materials
    const make = (color, more = {}) => finish(new THREE.MeshPhysicalMaterial({ color, side: THREE.DoubleSide, ...more }));
    const glaze = { roughness: 0.24, clearcoat: 0.7, clearcoatRoughness: 0.08 };
    const steelLook = { metalness: 0.92, roughness: 0.38, roughnessMap: brushed };
    const looks = {
        cup: make("#f3eee4", glaze),
        porcelain: make("#f1ede4", glaze),
        body: make("#c0c0c0", steelLook),
        steel: make("#c9c8c4", steelLook),
        chrome: make("#d6d6d4", { metalness: 1, roughness: 0.09 }),
        black: make("#151312", { roughness: 0.55 }),
        walnut: make("#3a2116", { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 }),
        sugar: make("#f6f3ec", { roughness: 1, bumpMap: rough, bumpScale: 5 }),
        biscuit: make("#c98d48", { roughness: 0.92 }),
    };

    // The room: a wooden counter and a tiled wall
    const wall = { wallColor: { value: new THREE.Color("#24504a") } };
    const counterTop = new THREE.Mesh(new THREE.PlaneGeometry(40, 32), make("#ffffff", { map: grain, roughness: 0.62, roughnessMap: worn, clearcoat: 0.12, clearcoatRoughness: 0.45, envMapIntensity: 0.8 }));
    counterTop.geometry.attributes.uv.array.forEach((value, i, all) => { all[i] = i % 2 ? value * 3.2 - 1.6 : value * 2; });
    counterTop.rotation.x = -Math.PI / 2;
    counterTop.position.z = 11;
    const tiles = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), finish(
        new THREE.MeshPhysicalMaterial({ map: tileColor, normalMap: tileNormal, roughness: 0.2, clearcoat: 0.3, clearcoatRoughness: 0.12, envMapIntensity: 0.75 }),
        `vec4 tileHere = texture2D(map, vMapUv);
        diffuseColor.rgb = mix(vec3(0.16, 0.15, 0.135), wallColor * tileHere.r, tileHere.g);`,
        wall,
    ));
    tiles.geometry.attributes.uv.array.forEach((value, i, all) => { all[i] = value * (40 / 6.6); });
    tiles.position.set(0, 20, -4.75);
    counterTop.receiveShadow = tiles.receiveShadow = true;
    scene.add(counterTop, tiles);

    // Soft dark patches where things touch the counter
    const patchCanvas = document.createElement("canvas");
    patchCanvas.width = patchCanvas.height = 128;
    const patchPen = patchCanvas.getContext("2d");
    const fade = patchPen.createRadialGradient(64, 64, 22, 64, 64, 64);
    fade.addColorStop(0, "rgb(0 0 0 / 75%)");
    fade.addColorStop(0.5, "rgb(0 0 0 / 28%)");
    fade.addColorStop(1, "rgb(0 0 0 / 0%)");
    patchPen.fillStyle = fade;
    patchPen.fillRect(0, 0, 128, 128);
    const patchLook = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(patchCanvas), transparent: true, depthWrite: false });
    function patch(parent, w, d, [x, y, z]) {
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), patchLook);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(x, y, z);
        parent.add(mesh);
        return mesh;
    }

    function piece(parent, geometry, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0]) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.position.set(x, y, z);
        mesh.rotation.set(rx, ry, rz);
        parent.add(mesh);
        return mesh;
    }
    const block = (w, h, d, r = 0.03) => new THREE.RoundedBoxGeometry(w, h, d, 3, r);
    const rod = (r, h, top = r, sides = 48) => new THREE.CylinderGeometry(top, r, h, sides);
    const tube = (points, r, sides = 14) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 48, r, sides);
    const lathe = (points, sides = 96) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), sides);

    // The cup. "round" goes from a straight mug (0) to a round bowl (1).
    const CUP = 0.8; // height
    const THICK = 0.045;
    const side = (up, round) => mix(0.49 + 0.03 * up, 0.25 + 0.43 * Math.sin(up * Math.PI * 0.5) ** 0.85, round);
    const steps = Array.from({ length: 25 }, (_, i) => i / 24);
    function cupShapes(round) {
        const foot = side(0, round) + 0.05 * round;
        const body = (up) => Math.max(side(up, round), foot * (1 - up * 7));
        const lip = body(1);
        return {
            shell: lathe([
                [0, 0.05], [foot - 0.07, 0.05], [foot - 0.055, 0], [foot - 0.015, 0], [foot, 0.012],
                ...steps.slice(1).map((s) => [body(s), 0.03 + s * (CUP - 0.03)]),
                [lip - 0.006, CUP + 0.014], [lip - THICK / 2, CUP + 0.02], [lip - THICK + 0.006, CUP + 0.012],
                ...steps.slice(2).reverse().map((s) => [Math.max(body(s) - THICK, 0), 0.03 + s * (CUP - 0.03)]),
                [Math.max(body(0.06) - 0.12, 0.05), 0.09], [0, 0.085],
            ]),
            handle: tube([
                [body(0.83) - 0.03, CUP * 0.83, 0], [body(0.86) + 0.1, CUP * 0.87, 0], [body(0.8) + 0.22, CUP * 0.76, 0],
                [body(0.7) + 0.235, CUP * 0.55, 0], [body(0.4) + 0.14, CUP * 0.34, 0], [body(0.3) - 0.03, CUP * 0.29, 0],
            ], 0.036),
        };
    }

    const items = {};
    for (const name of ["saucer", "cup", "spoon", "biscuit", "sugar"]) {
        items[name] = new THREE.Group();
        items[name].userData = { here: 1, lift: 0 };
        scene.add(items[name]);
    }
    let roundness = 0.8;
    const cupTurn = new THREE.Group();
    cupTurn.rotation.y = -0.35;
    items.cup.add(cupTurn);
    const shapes = cupShapes(roundness);
    const shell = piece(cupTurn, shapes.shell, looks.cup);
    const handle = piece(cupTurn, shapes.handle, looks.cup);
    handle.scale.z = 1.5;
    function shapeCup(round) {
        roundness = round;
        const made = cupShapes(round);
        shell.geometry.dispose();
        handle.geometry.dispose();
        shell.geometry = made.shell;
        handle.geometry = made.handle;
    }

    // The coffee in the cup
    const surface = buildSurface(renderer);
    const drink = { sim: { value: null }, coffee: { value: new THREE.Color("#75492c") }, milk: { value: new THREE.Color("#f6e6cc") } };
    const liquid = new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.18, envMapIntensity: 0.55 });
    liquid.defines = { ...liquid.defines, USE_UV: "" };
    finish(liquid, `
        vec2 on = vUv - 0.5;
        float milkHere = texture2D(sim, vUv).b;
        float cloud = fbm(vUv * 7.0 + fbm(vUv * 5.0) * 2.0);
        float dots = noise(vUv * 95.0) * noise(vUv * 41.0);
        float amount = smoothstep(0.2, 0.75, milkHere + (cloud - 0.5) * 0.16 * step(0.03, milkHere));
        float rim = smoothstep(0.43, 0.5, length(on));
        vec3 crema = coffee * mix(0.72, 1.28, cloud) * (1.0 - smoothstep(0.42, 0.7, dots) * 0.25);
        crema = mix(crema, coffee * 0.5, rim);
        diffuseColor.rgb = mix(crema, milk * mix(0.93, 1.03, cloud), amount * (1.0 - rim * 0.4));`, drink);
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(1, 96), liquid);
    coffee.rotation.x = -Math.PI / 2;
    coffee.receiveShadow = true;
    items.cup.add(coffee);

    // Saucer
    piece(items.saucer, lathe([[0, 0.035], [0.5, 0.035], [0.52, 0], [0.57, 0], [0.6, 0.035], [0.85, 0.075], [1.04, 0.135], [1.055, 0.147], [1.04, 0.156], [0.84, 0.1], [0.6, 0.07], [0.44, 0.066], [0.425, 0.056], [0, 0.056]]), looks.cup);
    patch(items.saucer, 2.9, 2.9, [0.08, 0.004, 0]);

    // Spoon: one sheet of steel, wide and hollow at one end
    const spoon = new THREE.Group();
    items.spoon.add(spoon);
    {
        const along = 60;
        const across = 12;
        const points = [];
        const order = [];
        for (const face of [0, 1]) {
            for (let i = 0; i <= along; i += 1) {
                const s = i / along;
                const bowl = clamp(1 - s / 0.3);
                const round = s < 0.3 ? Math.sqrt(Math.max(0, 1 - ((s - 0.14) / (s < 0.14 ? 0.14 : 0.17)) ** 2)) * 0.155 : 0;
                const stem = s > 0.24 ? mix(0.026, 0.062, clamp((s - 0.35) / 0.6) ** 1.5) * Math.sqrt(clamp((1 - s) / 0.03)) : 0;
                const w = Math.max(round, stem);
                const y = 0.05 + 0.075 * Math.sin(clamp((s - 0.22) / 0.3) * Math.PI * 0.5) - 0.05 * clamp((s - 0.5) / 0.5) ** 2;
                for (let j = 0; j <= across; j += 1) {
                    const t = (j / across) * 2 - 1;
                    const hollow = (1 - t * t) * (round / 0.155) ** 2 * 0.07 * (bowl > 0 ? 1 : 0);
                    points.push((s - 0.5) * 1.55, y - hollow - face * 0.018 * Math.sqrt(1 - t * t * 0.98), t * w);
                }
            }
        }
        const row = across + 1;
        const many = (along + 1) * row;
        for (const face of [0, 1]) {
            for (let i = 0; i < along; i += 1) {
                for (let j = 0; j < across; j += 1) {
                    const a = face * many + i * row + j;
                    const quad = [a, a + 1, a + row, a + 1, a + row + 1, a + row];
                    order.push(...(face ? quad.reverse() : quad));
                }
            }
        }
        const shape = new THREE.BufferGeometry();
        shape.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
        shape.setIndex(order);
        shape.computeVertexNormals();
        piece(spoon, shape, looks.chrome);
    }

    // A round tea biscuit with a stamped pattern
    const stamp = document.createElement("canvas");
    const stampHeight = document.createElement("canvas");
    stamp.width = stamp.height = stampHeight.width = stampHeight.height = 512;
    {
        const pen = stamp.getContext("2d");
        const deep = stampHeight.getContext("2d");
        const baked = pen.createRadialGradient(256, 256, 60, 256, 256, 256);
        baked.addColorStop(0, "#d9a767");
        baked.addColorStop(0.72, "#cf9650");
        baked.addColorStop(1, "#99591f");
        pen.fillStyle = baked;
        pen.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 2600; i += 1) {
            pen.fillStyle = i % 2 ? "rgb(110 60 15 / 14%)" : "rgb(255 225 165 / 16%)";
            pen.fillRect(chance(i) * 512, chance(i + 0.5) * 512, 1 + chance(i + 0.3) * 5, 1 + chance(i + 0.7) * 5);
        }
        deep.fillStyle = "#999";
        deep.fillRect(0, 0, 512, 512);
        for (const layer of [pen, deep]) {
            layer.strokeStyle = layer === deep ? "#ddd" : "rgb(255 220 160 / 30%)";
            layer.lineWidth = 7;
            layer.beginPath();
            layer.arc(256, 256, 196, 0, 7);
            layer.stroke();
            layer.fillStyle = layer === deep ? "#fff" : "rgb(120 66 20 / 40%)";
            layer.font = "bold 92px Consolas, Menlo, monospace";
            layer.textAlign = "center";
            layer.textBaseline = "middle";
            layer.fillText("<br>", 256, 256);
            layer.fillStyle = layer === deep ? "#111" : "#6e3d14";
            for (let i = 0; i < 22; i += 1) {
                const turn = (i / 22) * Math.PI * 2;
                const far = i % 2 ? 158 : 132;
                if (Math.abs(Math.sin(turn)) < 0.35) continue;
                layer.beginPath();
                layer.arc(256 + Math.cos(turn) * far, 256 + Math.sin(turn) * far, 6, 0, 7);
                layer.fill();
            }
        }
    }
    const stampMap = new THREE.CanvasTexture(stamp);
    stampMap.colorSpace = THREE.SRGBColorSpace;
    const biscuit = new THREE.Group();
    items.biscuit.add(biscuit);
    piece(biscuit, lathe([[0, 0], [0.35, 0], [0.372, 0.016], [0.372, 0.04], [0.36, 0.052]], 64), looks.biscuit);
    piece(biscuit, new THREE.CircleGeometry(0.361, 64), make("#ffffff", { map: stampMap, bumpMap: new THREE.CanvasTexture(stampHeight), bumpScale: 3, roughness: 0.9 }), [0, 0.052, 0], [-Math.PI / 2, 0, 0]);

    // Sugar
    items.sugar.position.set(1.62, 0, 0.72);
    [[0, 0.1, 0, 0.3], [0.29, 0.1, -0.1, 0.95], [0.12, 0.3, -0.03, 0.6]].forEach(([x, y, z, turn]) => piece(items.sugar, block(0.23, 0.19, 0.2, 0.014), looks.sugar, [x, y, z], [0, turn, 0]));
    patch(items.sugar, 0.95, 0.75, [0.14, 0.004, -0.04]);

    await pause();

    // The coffee machine, behind the cup
    const machine = new THREE.Group();
    machine.position.set(0.35, 0, -2.75);
    scene.add(machine);
    patch(machine, 5.4, 4.6, [0.1, 0.003, 0]);
    for (const x of [-1.55, 1.55]) for (const z of [-1.25, 1.2]) piece(machine, rod(0.13, 0.12, 0.16), looks.black, [x, 0.06, z]);
    // Tray
    piece(machine, block(3.6, 0.34, 3.1), looks.body, [0, 0.29, 0]);
    piece(machine, block(2.9, 0.04, 1.75, 0.01), looks.black, [0, 0.452, 0.55]);
    const TRAY = 0.5;
    for (let i = -14; i <= 14; i += 1) piece(machine, rod(0.018, 1.76, 0.018, 8), looks.chrome, [i * 0.1, TRAY - 0.018, 0.55], [Math.PI / 2, 0, 0]);
    for (const z of [-0.33, 1.43]) piece(machine, rod(0.026, 2.95, 0.026, 10), looks.chrome, [0, TRAY - 0.03, z], [0, 0, Math.PI / 2]);
    for (const x of [-1.47, 1.47]) piece(machine, rod(0.026, 1.8, 0.026, 10), looks.chrome, [x, TRAY - 0.03, 0.55], [Math.PI / 2, 0, 0]);
    // Back and head
    piece(machine, block(3.6, 2.5, 1.1), looks.body, [0, 1.68, -1.0]);
    piece(machine, block(3.2, 2.2, 0.03, 0.01), looks.steel, [0, 1.72, -0.44]);
    piece(machine, block(3.6, 1.12, 2.35, 0.045), looks.body, [0, 3.45, -0.375]);
    piece(machine, block(3.42, 0.94, 0.04, 0.015), looks.black, [0, 3.45, 0.79]);
    for (const x of [-1.62, 1.62]) for (const y of [3.07, 3.83]) piece(machine, rod(0.035, 0.03, 0.035, 20), looks.chrome, [x, y, 0.815], [Math.PI / 2, 0, 0]);
    // Group and handle
    const brewer = new THREE.Group();
    brewer.position.set(0, 0, 0.28);
    machine.add(brewer);
    piece(brewer, lathe([[0, 2.95], [0.52, 2.95], [0.52, 2.84], [0.43, 2.8], [0.41, 2.62], [0.47, 2.58], [0.47, 2.44], [0.44, 2.4], [0, 2.4]], 64), looks.chrome);
    for (let i = 0; i < 6; i += 1) piece(brewer, rod(0.035, 0.05, 0.035, 6), looks.steel, [Math.cos(i * 1.047 + 0.3) * 0.47, 2.83, Math.sin(i * 1.047 + 0.3) * 0.47]);
    const grip = new THREE.Group();
    grip.rotation.y = -0.42;
    brewer.add(grip);
    piece(grip, lathe([[0, 2.42], [0.4, 2.42], [0.41, 2.34], [0.36, 2.28], [0.33, 2.16], [0.1, 2.12], [0, 2.12]], 64), looks.chrome);
    piece(grip, rod(0.06, 0.34, 0.05, 20), looks.chrome, [0, 2.27, 0.52], [Math.PI / 2 + 0.1, 0, 0]);
    const gripShape = lathe([[0, 0], [0.066, 0], [0.074, 0.03], [0.07, 0.1], [0.088, 0.35], [0.1, 0.62], [0.085, 0.78], [0.045, 0.83], [0, 0.835]], 32);
    piece(grip, gripShape, looks.walnut, [0, 2.255, 0.68], [Math.PI / 2 + 0.1, 0, 0]);
    const SPOUT = 0.13;
    for (const x of [-SPOUT, SPOUT]) piece(brewer, tube([[0, 2.14, 0], [x * 0.8, 2.08, 0], [x, 2.0, 0], [x, 1.94, 0]], 0.042), looks.chrome);
    // Steam pipe and its knob
    piece(machine, new THREE.SphereGeometry(0.09, 28, 20), looks.chrome, [1.3, 2.85, 0.42]);
    piece(machine, tube([[1.3, 2.84, 0.42], [1.34, 2.6, 0.62], [1.36, 2.1, 0.78], [1.38, 1.5, 0.84], [1.38, 1.12, 0.86]], 0.036), looks.chrome);
    piece(machine, rod(0.03, 0.12, 0.05, 20), looks.chrome, [1.38, 1.08, 0.86]);
    piece(machine, tube([[1.348, 2.4, 0.7], [1.36, 2.1, 0.78], [1.372, 1.8, 0.82]], 0.055), looks.black);
    piece(machine, rod(0.05, 0.12), looks.chrome, [1.35, 3.45, 0.86], [Math.PI / 2, 0, 0]);
    piece(machine, lathe([[0, 0], [0.17, 0], [0.19, 0.03], [0.185, 0.13], [0.15, 0.17], [0, 0.18]], 48), looks.black, [1.35, 3.45, 0.9], [Math.PI / 2, 0, 0]);
    piece(machine, new THREE.CircleGeometry(0.1, 32), looks.chrome, [1.35, 3.45, 1.082]);
    // Pressure gauge
    const dialCanvas = document.createElement("canvas");
    dialCanvas.width = dialCanvas.height = 256;
    {
        const pen = dialCanvas.getContext("2d");
        pen.fillStyle = "#f4f1e8";
        pen.fillRect(0, 0, 256, 256);
        pen.translate(128, 128);
        pen.fillStyle = pen.strokeStyle = "#1a1715";
        pen.font = "bold 24px 'Segoe UI', sans-serif";
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        for (let i = 0; i <= 32; i += 1) {
            const turn = mix(-1.9, 1.4, i / 32) - Math.PI / 2;
            const big = i % 8 === 0;
            pen.lineWidth = big ? 5 : 2;
            pen.beginPath();
            pen.moveTo(Math.cos(turn) * 110, Math.sin(turn) * 110);
            pen.lineTo(Math.cos(turn) * (big ? 90 : 98), Math.sin(turn) * (big ? 90 : 98));
            pen.stroke();
            if (big) pen.fillText(i / 2, Math.cos(turn) * 70, Math.sin(turn) * 70);
        }
        pen.font = "20px 'Segoe UI', sans-serif";
        pen.fillText("bar", 0, 50);
    }
    const dialMap = new THREE.CanvasTexture(dialCanvas);
    dialMap.colorSpace = THREE.SRGBColorSpace;
    piece(machine, lathe([[0.27, 0], [0.32, 0], [0.33, 0.05], [0.31, 0.09], [0.275, 0.09], [0.265, 0.05]], 64), looks.chrome, [-1.18, 3.45, 0.81], [Math.PI / 2, 0, 0]);
    piece(machine, new THREE.CircleGeometry(0.275, 48), make("#ffffff", { map: dialMap, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.03 }), [-1.18, 3.45, 0.835]);
    const needle = new THREE.Group();
    needle.position.set(-1.18, 3.45, 0.85);
    machine.add(needle);
    piece(needle, block(0.014, 0.24, 0.008, 0.003), make("#a3201a", { roughness: 0.5 }), [0, 0.07, 0]);
    piece(needle, rod(0.028, 0.02, 0.028, 20), looks.black, [0, 0, 0], [Math.PI / 2, 0, 0]);
    // Small screen
    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = 512;
    screenCanvas.height = 176;
    const screenMap = new THREE.CanvasTexture(screenCanvas);
    screenMap.colorSpace = THREE.SRGBColorSpace;
    function writeScreen(text) {
        const pen = screenCanvas.getContext("2d");
        pen.fillStyle = "#0b0908";
        pen.fillRect(0, 0, 512, 176);
        pen.fillStyle = "#ffd9a0";
        pen.font = "64px Consolas, Menlo, monospace";
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        pen.fillText(text, 256, 92, 470);
        screenMap.needsUpdate = true;
    }
    writeScreen("Ready");
    piece(machine, block(1.02, 0.4, 0.03, 0.012), looks.steel, [-0.2, 3.45, 0.815]);
    piece(machine, new THREE.PlaneGeometry(0.94, 0.323), make("#0b0908", { emissive: "#ffffff", emissiveMap: screenMap, emissiveIntensity: 1.1, roughness: 0.25 }), [-0.2, 3.45, 0.832]);
    // Two steel buttons with a small light
    const glow = make("#30261c", { emissive: "#ffb765", emissiveIntensity: 0.6 });
    for (const x of [0.58, 0.9]) {
        piece(machine, rod(0.1, 0.05, 0.095), looks.chrome, [x, 3.45, 0.83], [Math.PI / 2, 0, 0]);
        piece(machine, new THREE.TorusGeometry(0.058, 0.008, 10, 32), glow, [x, 3.45, 0.857]);
    }
    // Cups that warm on top, behind a rail
    for (const y of [4.12, 4.26]) {
        piece(machine, tube([[-1.7, y, 0.7], [-0.8, y, 0.702], [0.8, y, 0.702], [1.7, y, 0.7]], 0.022, 10), looks.chrome);
        for (const x of [-1.7, 1.7]) piece(machine, rod(0.022, 1.9, 0.022, 10), looks.chrome, [x, y, -0.25], [Math.PI / 2, 0, 0]);
    }
    for (const x of [-1.7, -0.57, 0.57, 1.7]) piece(machine, rod(0.026, 0.29, 0.026, 10), looks.chrome, [x, 4.13, 0.7]);
    const spare = cupShapes(0.8);
    for (let i = 0; i < 6; i += 1) {
        const cup = new THREE.Group();
        cup.position.set(-1.15 + (i % 3) * 1.12 + chance(i + 3) * 0.06, 4.01 + 0.62, i < 3 ? 0 : -0.95);
        cup.rotation.set(Math.PI, 0.5 + chance(i) * 2, 0);
        cup.scale.setScalar(0.77);
        machine.add(cup);
        piece(cup, spare.shell, looks.porcelain);
        piece(cup, spare.handle, looks.porcelain).scale.z = 1.5;
    }

    // Join the parts of the machine that share a material. The graphics card then draws
    // about 10 things instead of 130. The needle stays apart because it moves.
    {
        machine.updateMatrixWorld(true);
        const back = machine.matrixWorld.clone().invert();
        const groups = new Map();
        machine.traverse((mesh) => {
            if (!mesh.isMesh || !mesh.castShadow || mesh.parent === needle) return;
            if (!groups.has(mesh.material)) groups.set(mesh.material, []);
            groups.get(mesh.material).push(mesh);
        });
        for (const [material, meshes] of groups) {
            const joined = { position: [], normal: [], uv: [] };
            const order = [];
            for (const mesh of meshes) {
                const shape = mesh.geometry.clone().applyMatrix4(back.clone().multiply(mesh.matrixWorld));
                const start = joined.position.length / 3;
                const { position } = shape.attributes;
                for (const name of Object.keys(joined)) for (const value of shape.attributes[name].array) joined[name].push(value);
                if (shape.index) for (const value of shape.index.array) order.push(start + value);
                else for (let i = 0; i < position.count; i += 1) order.push(start + i);
                mesh.removeFromParent();
            }
            const shape = new THREE.BufferGeometry();
            for (const [name, values] of Object.entries(joined)) shape.setAttribute(name, new THREE.Float32BufferAttribute(values, name === "uv" ? 2 : 3));
            shape.setIndex(order);
            piece(machine, shape, material);
        }
    }

    // Coffee runs from both spouts
    const streams = [-SPOUT, SPOUT].map((x) => {
        const stream = new THREE.Mesh(rod(0.011, 1, 0.022, 12), new THREE.MeshPhysicalMaterial({ color: "#4a2410", roughness: 0.15 }));
        stream.userData.x = x;
        scene.add(stream);
        return stream;
    });

    // The slip of paper that carries the request to the machine and the response back
    const slipCanvas = document.createElement("canvas");
    slipCanvas.width = 512;
    slipCanvas.height = 700;
    const slipMap = new THREE.CanvasTexture(slipCanvas);
    slipMap.colorSpace = THREE.SRGBColorSpace;
    slipMap.anisotropy = 8;
    function writeSlip(title, big, lines, color) {
        const pen = slipCanvas.getContext("2d");
        pen.fillStyle = "#fbf6ea";
        pen.fillRect(0, 0, 512, 700);
        pen.fillStyle = color;
        pen.fillRect(0, 0, 512, 128);
        pen.fillStyle = "#fff";
        pen.font = "600 66px 'Segoe UI', system-ui, sans-serif";
        pen.fillText(title, 40, 88);
        pen.fillStyle = color;
        pen.font = "700 92px Consolas, Menlo, monospace";
        big.forEach((line, i) => pen.fillText(line, 40, 250 + i * 104, 432));
        pen.fillStyle = "#4b3d34";
        pen.font = "400 44px Consolas, Menlo, monospace";
        lines.forEach((line, i) => pen.fillText(line, 40, 510 + i * 62));
        pen.strokeStyle = "#cdbfa8";
        pen.lineWidth = 4;
        pen.setLineDash([14, 12]);
        pen.strokeRect(-9, 434, 530, 1);
        pen.setLineDash([]);
        slipMap.needsUpdate = true;
    }
    const slip = new THREE.Group();
    const paperLook = new THREE.MeshPhysicalMaterial({ color: "#fbf6ea", roughness: 0.9 });
    const printed = new THREE.MeshPhysicalMaterial({ map: slipMap, roughness: 0.9 });
    piece(slip, new THREE.BoxGeometry(0.92, 0.012, 1.26), paperLook);
    piece(slip, new THREE.PlaneGeometry(0.92, 1.26), printed, [0, 0.0065, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
    scene.add(slip);

    // The jug that follows the pointer while milk is poured
    const jug = new THREE.Group();
    const jugBody = new THREE.Group();
    jug.add(jugBody);
    const milkLook = new THREE.MeshStandardMaterial({ color: "#f7efe0", roughness: 0.35 });
    piece(jugBody, lathe([[0, 0], [0.3, 0], [0.325, 0.02], [0.33, 0.2], [0.29, 0.42], [0.255, 0.55], [0.285, 0.68], [0.275, 0.68], [0.245, 0.55], [0.28, 0.42], [0.315, 0.2], [0.3, 0.03]]), looks.chrome);
    piece(jugBody, tube([[0.27, 0.6, 0], [0.48, 0.61, 0], [0.55, 0.45, 0], [0.5, 0.2, 0], [0.32, 0.14, 0]], 0.022), looks.chrome).scale.z = 1.8;
    piece(jugBody, new THREE.CircleGeometry(0.245, 40), milkLook, [0, 0.52, 0], [-Math.PI / 2, 0, 0]);
    jugBody.scale.setScalar(0.68);
    jugBody.position.set(0.4, 0.62, 0);
    jugBody.rotation.z = 0.98;
    piece(jug, rod(0.014, 0.7, 0.026, 12), milkLook, [0, 0.35, 0]);
    jug.visible = false;
    scene.add(jug);

    // Steam: thin wisps on a sheet that always faces the camera
    const steamLook = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { time: { value: 0 }, strength: { value: 0 } },
        vertexShader: `
            varying vec2 at;
            void main() {
                at = uv;
                vec4 middle = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
                vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
                gl_Position = projectionMatrix * (middle + vec4(position.x, 0.0, 0.0, 0.0) + vec4(up * position.y, 0.0));
            }`,
        fragmentShader: `
            varying vec2 at;
            uniform float time, strength;
            ${NOISE}
            void main() {
                vec2 p = vec2((at.x - 0.5) * 2.2, at.y * 2.4);
                p.x += (fbm(vec2(at.y * 2.2 - time * 0.22, time * 0.06)) - 0.5) * 1.5 * at.y;
                float drift = fbm(p * vec2(1.6, 0.9) + vec2(0.0, -time * 0.3));
                float wisp = fbm(p * vec2(3.0, 1.0) + vec2(drift * 2.4, -time * 0.42));
                float shape = pow(smoothstep(0.42, 0.8, wisp), 1.4);
                float width = mix(0.5, 0.95, at.y);
                float edges = smoothstep(width, 0.05, abs(p.x)) * smoothstep(0.0, 0.16, at.y) * smoothstep(1.0, 0.35, at.y);
                gl_FragColor = vec4(vec3(1.0, 0.97, 0.93), shape * edges * strength);
            }`,
    });
    const steam = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.3).translate(0, 1.15, 0), steamLook);
    steam.frustumCulled = false;
    steam.renderOrder = 5;
    scene.add(steam);

    // Roasted beans. beans.js moves them.
    const beanShape = new THREE.SphereGeometry(0.1, 40, 26);
    {
        const spots = beanShape.attributes.position;
        for (let i = 0; i < spots.count; i += 1) {
            const [x, y, z] = [spots.getX(i), spots.getY(i), spots.getZ(i)];
            const line = z - Math.sin(x * 26) * 0.008;
            const flat = y > 0 ? 0.42 : 0.82;
            const groove = y > 0 ? 0.02 * Math.exp(-((line / 0.011) ** 2)) * clamp(1.2 - (x / 0.1) ** 2) : 0;
            spots.setXYZ(i, x * 1.32, y * flat - groove + 0.02, z * 0.92);
        }
        beanShape.computeVertexNormals();
    }
    const BEANS = 34;
    const beans = new THREE.InstancedMesh(beanShape, make("#ffffff", { roughness: 0.5, clearcoat: 0.18, clearcoatRoughness: 0.35 }), BEANS);
    beans.castShadow = beans.receiveShadow = true;
    beans.frustumCulled = false;
    scene.add(beans);
    for (let i = 0; i < BEANS; i += 1) beans.setColorAt(i, new THREE.Color("#3a1c0d").multiplyScalar(mix(0.65, 1.35, chance(i + 6))));
    const physics = makeBeans(BEANS, { x: 2.15, z: -0.35 });

    // What the beans can bump into: the sugar, the machine and the saucer
    const machineBox = { x: 0.35, z: -2.75, turn: 0, w: 3.6, h: 0.46, d: 3.1, low: 0 };
    const sugarBoxes = items.sugar.children.filter((mesh) => mesh.castShadow).map((mesh) => ({
        x: items.sugar.position.x + mesh.position.x, z: items.sugar.position.z + mesh.position.z, turn: mesh.rotation.y, w: 0.23, h: 0.19, d: 0.2, low: mesh.position.y - 0.095,
    }));
    const solid = { saucer: true, boxes: [machineBox, ...sugarBoxes] };
    function checkSolid() {
        const saucer = items.saucer.userData.here > 0.5;
        const sugar = items.sugar.userData.here > 0.5;
        if (saucer === solid.saucer && sugar === solid.boxes.length > 1) return;
        solid.saucer = saucer;
        solid.boxes = sugar ? [machineBox, ...sugarBoxes] : [machineBox];
        physics.wake();
    }
    const beanPlace = new THREE.Object3D().matrix;
    function showBeans() {
        for (const [i, { at, axes: a }] of physics.list.entries()) {
            beanPlace.set(a[0], a[3], a[6], at[0], a[1], a[4], a[7], at[1], a[2], a[5], a[8], at[2], 0, 0, 0, 1);
            beans.setMatrixAt(i, beanPlace);
        }
        beans.instanceMatrix.needsUpdate = true;
    }
    if (calm) physics.settle(solid);
    showBeans();

    // What the story and the visitor change
    const state = {
        view: 0, // 0 first screen, 1 the web, 2 HTML, 3 CSS, 4 JavaScript, 5 where to begin
        order: 0, // 1: the order slip lies on the counter
        slip: 0, // 0: the slip is in front of the visitor. 1: it is under the machine.
        hand: 0, // like serve, but changed by the order
        empty: 0, // 1: the cup waits for its coffee
        plaster: -1, // plaster rises to this height when the styles go
        paint: -1, // and the finished look rises to this height when they return
        evening: 0,
        serve: 0, // 0: the cup is on the counter. 1: under the spouts.
        fill: 1, // coffee in the cup, set by scrolling
        brewed: 0, // coffee in the cup, set by the visitor
        cup: 0, // 1: the cup is there even if the HTML has none
        flowing: 0,
        pressure: 0,
        shake: 0,
        near: 0, // the camera moves in when the page opens
        spin: 0, // turned by the visitor
        lookX: 0,
        lookY: 0,
    };

    // The camera for each part: what it looks at, how much must fit, and from where.
    const views = [
        { x: 0, y: 0.62, z: 0, high: 2.75, wide: 3.1, up: 0.44, turn: -0.12, side: 1 },
        { x: -0.3, y: 0.75, z: -0.6, high: 4.7, wide: 5.1, up: 0.56, turn: -0.1, side: -1 },
        { x: 0.3, y: 1.7, z: -0.9, high: 4.7, wide: 4.6, up: 0.3, turn: -0.42, side: 1 },
        { x: 0.3, y: 1.55, z: -0.9, high: 4.3, wide: 4.5, up: 0.27, turn: 0.42, side: -1 },
        { x: 0.3, y: 1.95, z: -2.2, high: 3.7, wide: 3.7, up: 0.2, turn: -0.3, side: 1 },
        { x: 0, y: 0.5, z: 0.05, high: 2.75, wide: 2.75, up: 1.22, turn: 0, side: -1 },
    ];
    let width = 1;
    let height = 1;
    let bar = 0; // height of the bar at the top
    let menu = 0; // height of the courses at the bottom of the first screen
    let rooms = views.map(() => 0); // on narrow windows: where the heading ends
    let floors = views.map(() => 0); // and where the sheet of code begins
    const blocks = [...document.querySelectorAll(".hero .text, .step .text")];

    // On a slow computer, draw fewer points instead of fewer pictures.
    let detail = 1;
    let slow = 0;
    function keepUp(gap) {
        slow = clamp(slow + (gap > 0.022 && gap < 0.3 ? 1 : -1), 0, 45);
        if (slow === 45 && detail > 0.6) {
            detail -= 0.15;
            slow = 0;
            resize();
        }
    }

    function resize() {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75) * detail);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        bar = document.querySelector(".site").offsetHeight;
        menu = document.querySelector(".menu").offsetHeight;
        const visible = (child) => child.offsetHeight > 0;
        rooms = blocks.map((block, i) => {
            const above = [...block.children].filter(visible);
            const last = i ? above[0] : above.at(-1);
            return last.offsetTop + last.offsetHeight;
        });
        floors = blocks.map((block, i) => (i ? [...block.children].filter(visible)[1].offsetTop : block.parentElement.offsetHeight - menu));
    }

    let before = 0;
    const between = (key) => {
        const first = Math.min(Math.floor(state.view), views.length - 2);
        return mix(views[first][key], views[first + 1][key], state.view - first);
    };
    const TOP = 9;
    spoon.scale.setScalar(0.88);
    // Calculated: the height and slope at which the bowl and the end of the handle both touch
    const SPOON = { saucer: { y: 0.1348, pitch: -0.0705 }, counter: { y: -0.0009, pitch: -0.072 } };
    const daylight = new THREE.Color("#fff0d8");
    let shadowsOf = ""; // what the shadows on the screen show

    function draw(time, touch) {
        keepUp(time - before);
        const seconds = Math.min(time - before, 0.033);
        before = time;

        const plain = state.plaster > TOP - 0.1;
        levels.low.value = plain ? -9 : state.plaster;
        levels.high.value = plain && state.paint < TOP - 0.1 ? state.paint : 99;
        const day = 1 - state.evening;
        for (const sun of suns) {
            sun.intensity = mix(0.5, 3.4, day) / LIGHTS;
            sun.color.set("#8fa8d8").lerp(daylight, day);
        }
        lamp.intensity = state.evening * 210;
        scene.environmentIntensity = mix(0.4, 0.85, day);
        glow.emissiveIntensity = 0.6 + state.evening * 1.2 + state.flowing * 2;

        machine.position.y = calm ? 0 : Math.sin(time * 190) * 0.004 * state.shake;
        needle.rotation.z = -mix(-1.9, 1.4, state.pressure * 0.5625) + (calm ? 0 : Math.sin(time * 40) * 0.02 * state.pressure);

        // Where everything stands
        const served = Math.max(state.serve, state.hand);
        const cupPlace = [mix(0, machine.position.x, served), mix(0.06 * items.saucer.userData.here, TRAY, served) + Math.sin(served * Math.PI) * 0.4, mix(0, -2.47, served)];
        // The slip lies on the wood, passes the saucer and goes under the machine.
        slip.visible = state.order > 0.01 && state.slip < 0.99;
        slip.position.set(mix(-1.5, -0.85, clamp(state.slip * 2 - 0.9)), 0.012 + (1 - state.order) * 0.6, mix(1.05, -2.1, state.slip));
        slip.rotation.y = mix(0.12, 0, clamp(state.slip * 2));
        slip.scale.setScalar(Math.max(0.01, state.order));
        items.cup.position.set(...cupPlace);
        // The spoon touches the saucer in two places: under its bowl, and near the end of its handle on the rim.
        // Without the saucer, the spoon and the biscuit lie on the counter.
        const held = clamp(items.saucer.userData.here);
        spoon.position.set(0.03, mix(SPOON.counter.y, SPOON.saucer.y, held), 0.76);
        spoon.rotation.set(0.05 * held, 0.14, mix(SPOON.counter.pitch, SPOON.saucer.pitch, held), "YXZ");
        biscuit.position.set(-0.74, mix(0, 0.1138, held), 0.02);
        biscuit.rotation.set(0.0488 * held, 0.35, -0.1415 * held, "YXZ");
        items.spoon.position.y = items.biscuit.position.y = items.saucer.position.y = items.sugar.position.y = 0;
        for (const [name, item] of Object.entries(items)) {
            // The sugar and the beans go while nobody can see them, so that nothing lies behind the last text.
            const here = name === "cup" ? Math.max(item.userData.here, state.cup) : name === "sugar" && state.view > 3.9 ? 0 : item.userData.here;
            item.visible = here > 0.01;
            item.scale.setScalar(clamp(here * 3));
            item.position.y += (1 - here) * 0.7 + item.userData.lift;
        }

        // Coffee
        const amount = Math.max(state.fill, state.brewed) * (1 - state.empty);
        const up = 0.14 + amount * 0.74;
        coffee.visible = amount > 0.01;
        coffee.position.y = 0.03 + up * (CUP - 0.03);
        coffee.scale.setScalar(Math.max(side(up, roundness) - THICK + 0.004, 0.05));
        if (coffee.visible) surface.flow();
        drink.sim.value = surface.texture();
        const cupTop = items.cup.position.y;
        for (const stream of streams) {
            stream.visible = state.flowing > 0.02;
            const low = cupTop + coffee.position.y;
            const high = 1.95;
            stream.scale.set(state.flowing, high - low, state.flowing);
            stream.position.set(machine.position.x + stream.userData.x, (high + low) / 2, machine.position.z + 0.28);
        }

        const warm = amount * clamp(items.cup.scale.x) * clamp(1.6 - Math.abs(between("up")));
        steam.visible = warm > 0.05;
        steam.position.set(items.cup.position.x, cupTop + coffee.position.y, items.cup.position.z);
        steamLook.uniforms.time.value = calm ? 4 : time;
        steamLook.uniforms.strength.value = warm * 0.62;

        beans.visible = state.view <= 3.9;
        checkSolid();
        const rolling = beans.visible && physics.move(seconds, touch, solid);
        if (rolling) showBeans();

        // Shadows are most of the work, so draw them again only when something that has a shadow moved.
        const casting = [served, state.order, state.slip, state.cup, state.view > 3.9, roundness, held, jug.visible, ...Object.values(items).flatMap(({ userData }) => [userData.here, userData.lift])].join();
        if (rolling || jug.visible || state.shake > 0 || casting !== shadowsOf) renderer.shadowMap.needsUpdate = true;
        shadowsOf = casting;

        // Fit the scene into its part of the window: beside the text, or below it.
        const beside = !narrow.matches;
        const first = Math.min(Math.floor(state.view), views.length - 2);
        const part = state.view - first;
        const top = beside ? bar * clamp(state.view) : mix(rooms[first], rooms[first + 1], part);
        const end = beside ? height - menu * clamp(1 - state.view) : mix(floors[first], floors[first + 1], part);
        const free = Math.max(end - top, height * 0.2);
        const share = (free / height) * 0.94;
        const half = Math.tan((camera.fov * Math.PI) / 360);
        const angle = clamp(between("up") - state.lookY * 0.07, 0.05, 1.45);
        const distance = (Math.max(between("high") / share, between("wide") / ((beside ? 0.5 : 0.96) * camera.aspect)) / (2 * half)) * (1 + state.near * 0.22);
        const turn = between("turn") + state.spin + state.lookX * 0.1;
        const [x, y, z] = [between("x"), between("y"), between("z")];
        camera.position.set(x - Math.sin(turn) * Math.cos(angle) * distance, y + Math.sin(angle) * distance, z + Math.cos(turn) * Math.cos(angle) * distance);
        camera.lookAt(x, y, z);
        const moveX = beside ? between("side") * 0.23 : 0;
        const moveY = (end - free / 2) / height - 0.5;
        camera.setViewOffset(width, height, -moveX * width, -moveY * height, width, height);
        renderer.render(scene, camera);
    }

    // Where is the pointer? On the coffee, on a thing, or on the counter
    const ray = new THREE.Raycaster();
    const pointAt = new THREE.Vector2();
    const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();
    // Two simple boxes are enough to know that the pointer is on the machine.
    const machineParts = [[3.6, 0.5, 3.1, 0.25, -2.75], [3.6, 3.6, 2.35, 2.3, -3.125]].map(([w, h, d, y, z]) => {
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d));
        box.position.set(0.35, y, z);
        box.updateMatrixWorld();
        return box;
    });
    function aim(x, y) {
        pointAt.set((x / width) * 2 - 1, 1 - (y / height) * 2);
        ray.setFromCamera(pointAt, camera);
        const onCoffee = coffee.visible && items.cup.visible ? ray.intersectObject(coffee)[0] : null;
        const onGround = ray.ray.intersectPlane(ground, hit);
        return {
            coffee: onCoffee && { uv: onCoffee.uv, at: onCoffee.point.clone() },
            ground: onGround && hit.clone(),
            machine: () => ray.intersectObjects(machineParts).length > 0,
            item: () => Object.keys(items).find((name) => items[name].visible && ray.intersectObject(items[name], true).length > 0),
        };
    }
    const spot = new THREE.Vector3();
    function onScreen(name) {
        const places = { cup: [0, 0.95, 0], saucer: [0.95, 0.15, 0.4], spoon: [0.1, 0.2, 0.85], biscuit: [-0.8, 0.25, 0.05], sugar: [0.12, 0.45, 0] };
        spot.set(...places[name]).applyMatrix4(items[name].matrixWorld).project(camera);
        return [((spot.x + 1) / 2) * width, ((1 - spot.y) / 2) * height];
    }

    // The colours that visitors choose. The first machine colour is bare steel.
    const named = (color) => new THREE.Color(color);
    function paintPart(part, color) {
        if (part === "wall") wall.wallColor.value.copy(named(color)).multiplyScalar(0.8);
        else if (part === "cup") looks.cup.color.copy(named(color));
        else {
            const metal = color === "#c0c0c0";
            looks.body.color.copy(named(color));
            Object.assign(looks.body, metal ? { metalness: 0.92, roughness: 0.38, clearcoat: 0 } : { metalness: 0, roughness: 0.4, clearcoat: 0.6 });
            looks.body.needsUpdate = true;
        }
    }

    resize();
    await pause();
    // Let the graphics card prepare its programs while the page stays usable.
    await renderer.compileAsync?.(scene, camera);
    return { canvas, hop: physics.hop, state, items, drink, surface, jug, resize, draw, aim, onScreen, shapeCup, paintPart, writeScreen, writeSlip };
}
