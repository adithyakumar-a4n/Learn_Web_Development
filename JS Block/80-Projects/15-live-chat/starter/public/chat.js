const joinForm = document.querySelector("#join");
const room = document.querySelector("#room");

joinForm.addEventListener("submit", (event) => {
    event.preventDefault();
    joinForm.hidden = true;
    room.hidden = false;
    // Step 5: connect to /chat?name=… and show the events.
    // Step 6: connect again after a lost connection, and wait longer each time.
});
