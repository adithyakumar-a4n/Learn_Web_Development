import { SignJWT, decodeJwt, jwtVerify } from "jose";

const secret = crypto.getRandomValues(new Uint8Array(32));

const token = await new SignJWT({ role: "cook" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("user-7")
    .setExpirationTime("10m")
    .sign(secret);

console.log(token.split(".").length, "parts");

const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
console.log(payload.sub, payload.role);

const [header, , signature] = token.split(".");
const changed = btoa(JSON.stringify({ ...decodeJwt(token), role: "admin" })).replaceAll("=", "");

try {
    await jwtVerify(`${header}.${changed}.${signature}`, secret, { algorithms: ["HS256"] });
} catch (error) {
    console.log(error.code);
}
