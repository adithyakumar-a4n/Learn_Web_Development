const port = Number(process.env.PORT ?? 4000);
const name = process.env.SHOP_NAME;

if (!name) {
    console.error("Please set SHOP_NAME");
    process.exit(1);
}

console.log(`${name} uses port ${port}`);
