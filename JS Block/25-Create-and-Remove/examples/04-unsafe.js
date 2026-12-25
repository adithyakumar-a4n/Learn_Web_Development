const comment = `Nice! <img src="" onerror="console.log('Their code runs here')">`;

document.querySelector("#safe").textContent = comment;
document.querySelector("#unsafe").innerHTML = comment;
