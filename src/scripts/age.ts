const birthday = { year: 2004, month: 4, day: 16 };
const localDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Lima",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

export function ageInPeru(now: Date): number {
  const parts = localDate.formatToParts(now);
  function value(type: "year" | "month" | "day"): number {
    return Number(parts.find((part) => part.type === type)?.value);
  }
  const month = value("month");
  const beforeBirthday =
    month < birthday.month ||
    (month === birthday.month && value("day") < birthday.day);
  return value("year") - birthday.year - Number(beforeBirthday);
}
