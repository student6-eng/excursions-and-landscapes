/* Екран «Запис підтверджено»: показує дані останньої заявки */
(function () {
  var booking = null;
  try { booking = JSON.parse(sessionStorage.getItem("lastBooking") || "null"); } catch (e) {}

  if (!booking) {
    document.getElementById("confirm-missing").hidden = false;
    return;
  }

  function people(n) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return n + " людина";
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return n + " людини";
    return n + " людей";
  }

  var map = {
    "c-title": booking.title,
    "c-date": booking.date,
    "c-meet": booking.meet,
    "c-name": booking.name,
    "c-phone": booking.phone,
    "c-people": people(booking.people),
    "c-price": booking.price
  };
  Object.keys(map).forEach(function (id) {
    document.getElementById(id).textContent = map[id];
  });
  document.getElementById("c-back").href = "excursion.html?id=" + encodeURIComponent(booking.excursionId);
  document.getElementById("confirm-card").hidden = false;
})();
