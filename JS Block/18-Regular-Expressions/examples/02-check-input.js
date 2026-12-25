const pinCode = /^[1-9]\d{5}$/;

console.log(pinCode.test("500001"));
console.log(pinCode.test("5000"));
console.log(pinCode.test("My code is 500001."));
