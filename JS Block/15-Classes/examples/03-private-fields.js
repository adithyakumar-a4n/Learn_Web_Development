class Account {
    #balance = 0;

    deposit(amount) {
        if (amount <= 0) {
            throw new Error("The amount must be more than 0.");
        }
        this.#balance += amount;
    }

    getBalance() {
        return this.#balance;
    }
}

const account = new Account();
account.deposit(500);
console.log(account.getBalance());
console.log(account.balance);
