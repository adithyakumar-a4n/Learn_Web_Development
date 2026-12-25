const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");

circle.setAttribute("cx", 60);
circle.setAttribute("cy", 50);
circle.setAttribute("r", 40);
circle.setAttribute("fill", "gold");
document.querySelector("svg").append(circle);
