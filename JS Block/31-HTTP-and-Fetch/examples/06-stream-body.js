async function main() {
    const response = new Response("Hello from Hyderabad");
    let bytes = 0;

    for await (const chunk of response.body) {
        bytes += chunk.length;
    }

    console.log(`${bytes} bytes`);
}

main();
