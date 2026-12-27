function createAccount() {
    let balance = 0;

    return {
        deposit(amount) {
            if (amount > 0) {
                balance += amount;
            }
        },
        getBalance: () => balance,
    };
}

const account = createAccount();
account.deposit(500);
account.deposit(-9000);
account.balance = 1000000;

console.log(account.getBalance());
