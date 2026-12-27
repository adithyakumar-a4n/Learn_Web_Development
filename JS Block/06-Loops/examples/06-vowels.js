const word = "Hyderabad";
let vowels = 0;

for (const letter of word) {
    if ("aeiou".includes(letter.toLowerCase())) {
        vowels++;
    }
}

console.log(vowels);
