function createTicket({ film, seats = 1, snacks = false }) {
    return `${film}, seats: ${seats}, snacks: ${snacks ? "yes" : "no"}`;
}

console.log(createTicket({ film: "Night Market", snacks: true }));
