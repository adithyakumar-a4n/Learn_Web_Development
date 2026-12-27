const stock = { tea: 12, milk: 0 };

for (const [name, amount] of Object.entries(stock)) {
    console.log(`${name}: ${amount > 0 ? amount : "sold out"}`);
}
