class Counter {
    count = 0;

    add() {
        this.count++;
    }
}

const visitors = new Counter();
visitors.add();
visitors.add();

const orders = new Counter();
console.log(visitors.count, orders.count);
