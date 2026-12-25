"use strict";

const counter = {
    count: 5,
    show() {
        console.log(this.count);
    },
};

counter.show();

const show = counter.show;
show();
