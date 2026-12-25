export async function signUp({ email, users, mailer }) {
    if (users.has(email)) return { created: false };
    users.add(email);
    await mailer.send({ to: email, subject: "Welcome" });
    return { created: true };
}
