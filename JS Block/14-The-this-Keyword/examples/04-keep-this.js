const counter = {
    count: 5,
    show() {
        console.log(this.count);
    },
};

function runLater(task) {
    task();
}

runLater(() => counter.show());
