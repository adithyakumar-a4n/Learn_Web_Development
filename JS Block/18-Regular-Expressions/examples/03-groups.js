const pattern = /^(?<day>\d{2})\/(?<month>\d{2})\/(?<year>\d{4})$/;
const match = "15/01/2026".match(pattern);

if (match) {
    const { day, month, year } = match.groups;
    console.log(`${year}-${month}-${day}`);
}
