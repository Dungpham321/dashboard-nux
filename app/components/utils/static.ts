// utils/resetTime.js
export function resetTime(date: any) {
  const newDate = new Date(date.valueOf());
  newDate.setHours(0, 0, 0, 0);
  return newDate;
}
