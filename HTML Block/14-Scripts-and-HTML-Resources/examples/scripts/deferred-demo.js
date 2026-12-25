const status = document.querySelector("#status");
status.textContent = "Deferred script executed after HTML parsing.";

const template = document.querySelector("#message-template");
const fragment = template.content.cloneNode(true);
fragment.querySelector("h2").textContent = "Template content";
fragment.querySelector("p").textContent =
  "JavaScript cloned this inert template and inserted the content into the page.";
document.querySelector("#messages").append(fragment);
