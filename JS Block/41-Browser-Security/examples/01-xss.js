const search = `<img src="" onerror="console.log('Attack!')">`;
const website = "javascript:console.log('Attack!')";

document.querySelector("#danger").innerHTML = `Results for ${search}`;
document.querySelector("#safe").textContent = `Results for ${search}`;

function safeLink(address) {
    if (!URL.canParse(address)) return "#";
    const url = new URL(address);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "#";
}

document.querySelector("#link").href = safeLink(website);
