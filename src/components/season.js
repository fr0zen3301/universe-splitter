/**
 * Returns true during winter months (December, January, February).
 */
export function isWinter(date = new Date()) {
  const month = date.getMonth(); // 0 = Jan, 1 = Feb, 11 = Dec
  return month === 11 || month === 0 || month === 1;
}
