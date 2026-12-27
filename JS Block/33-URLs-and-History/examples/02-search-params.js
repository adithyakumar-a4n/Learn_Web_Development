const url = new URL("https://shop.example/search");

url.searchParams.set("q", "tea & coffee");
url.searchParams.set("page", 1);

console.log(url.href);
console.log(new URLSearchParams("q=masala+dosa").get("q"));
