class Ticket {
    constructor(film, price) {
        this.film = film;
        this.price = price;
    }

    describe() {
        return `${this.film}: ₹${this.price}`;
    }
}

class StudentTicket extends Ticket {
    constructor(film, price) {
        super(film, price / 2);
    }

    describe() {
        return `${super.describe()} (student)`;
    }
}

const tickets = [new Ticket("Blue Hour", 200), new StudentTicket("Blue Hour", 200)];
for (const ticket of tickets) {
    console.log(ticket.describe());
}
