function share(total, people) {
    if (people <= 0) {
        return "There is nobody to share with.";
    }
    return `Each person pays ${total / people}.`;
}

console.log(share(900, 3));
console.log(share(900, 0));
