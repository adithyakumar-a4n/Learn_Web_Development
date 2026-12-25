const date = new Date(2026, 0, 15, 18, 30);

const day = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "short" });
console.log(day.format(date));

const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });
console.log(clock.format(date));
