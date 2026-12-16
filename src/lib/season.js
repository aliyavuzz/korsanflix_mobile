/** Yilbasi sezonu: 1 Aralik - 7 Ocak (logoya Noel sapkasi takilir). Web'deki app/lib/season.js ile ayni. */
export function isHolidaySeason(date = new Date()) {
  const m = date.getMonth(); // 0 = Ocak
  const d = date.getDate();
  return m === 11 || (m === 0 && d <= 7);
}
