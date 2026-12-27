const url = new URL("https://shop.example:8080/films/drama?page=2&sort=year#top");

console.log(url.origin);
console.log(url.pathname);
console.log(url.search);
console.log(url.hash);
console.log(url.searchParams.get("page"));
