const actions = [];

for (let i = 0; i < 3; i++) {
    actions.push(() => i);
}

console.log(actions.map((action) => action()));
