const counter = {
    value: 0,
    add() {
        this.value++;
    },
};

counter.add();
counter.add();
console.log(counter.value);
