class Temperature {
    constructor(celsius) {
        this.celsius = celsius;
    }

    get fahrenheit() {
        return this.celsius * 1.8 + 32;
    }

    set fahrenheit(value) {
        this.celsius = (value - 32) / 1.8;
    }
}

const today = new Temperature(30);
console.log(today.fahrenheit);

today.fahrenheit = 50;
console.log(today.celsius);
