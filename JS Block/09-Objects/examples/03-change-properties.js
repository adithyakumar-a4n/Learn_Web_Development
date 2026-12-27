const profile = { name: "Adithya", city: "Hyderabad", points: 10 };

profile.points += 5;
profile.level = "Beginner";
delete profile.city;

console.log(profile);
