const typed = "  Too    many   spaces ";
console.log(typed.trim().replace(/\s+/g, " "));

const phone = "+91 98765-43210";
console.log(phone.replace(/[^\d+]/g, ""));

const card = "1234567812345678";
console.log(card.replace(/\d(?=\d{4})/g, "*"));
