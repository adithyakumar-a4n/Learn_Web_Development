const form = document.querySelector("form");

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const booking = Object.fromEntries(new FormData(form));
    console.log(booking);
    console.log(Number(booking.guests) + 1);
});
