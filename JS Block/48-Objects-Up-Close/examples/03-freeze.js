"use strict";

const settings = Object.freeze({ city: "Hyderabad", colors: ["gold"] });

try {
    settings.city = "Warangal";
} catch (error) {
    console.log(error.name);
}

settings.colors.push("black");
console.log(settings);
