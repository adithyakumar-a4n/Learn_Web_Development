const word = "నమస్తే";
console.log(new TextEncoder().encode(word).length, word.length);

const toHex = (bytes) => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
console.log(toHex(new Uint8Array([255, 10])));
