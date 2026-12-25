const counter = {
    count: 5,
    show() {
        console.log(this.count);
    },
};

const show = counter.show.bind(counter);
show();
