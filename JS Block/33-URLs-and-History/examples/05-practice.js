const url = new URL("https://weather.example/?city=Hyderabad&unit=c");
console.log(url.searchParams.get("city"));

url.searchParams.set("city", "Navi Mumbai");
console.log(url.href);
