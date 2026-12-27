const wanted = true;

if (wanted) {
    const { report } = await import("./report.js");
    console.log(report());
}
