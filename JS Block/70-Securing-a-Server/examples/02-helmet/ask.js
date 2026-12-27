const { headers } = await fetch("http://localhost:4000");

for (const name of ["strict-transport-security", "x-content-type-options", "x-frame-options", "referrer-policy"]) {
    console.log(`${name}: ${headers.get(name)}`);
}
console.log(headers.get("content-security-policy").split(";")[0]);
