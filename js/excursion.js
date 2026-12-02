/* Сторінка екскурсії: показ даних за ?id=... і форма запису.
   Заявка зберігається в sessionStorage і показується на екрані
   «Запис підтверджено». Надсилання гіду в Telegram — у sendBooking(). */
(function () {
  var list = window.EXCURSIONS || [];
  var id = new URLSearchParams(window.location.search).get("id");
  var ex = list.filter(function (e) { return e.id === id; })[0];

  function $(sel) { return document.getElementById(sel); }
  function text(elId, value) { $(elId).textContent = value; }

  if (!ex) {
    text("page-title", "Екскурсію не знайдено");
    text("crumb-title", "Не знайдено");
    $("ex-missing").hidden = false;
    document.title = "Екскурсію не знайдено — Екскурсії та краєзнавство";
    return;
  }

  /* ---------- Заповнення сторінки ---------- */
  document.title = ex.title + " — Екскурсії та краєзнавство";
  text("crumb-title", ex.title);
  text("ex-kicker", ex.temaName + " · " + ex.city);
  text("page-title", ex.title);
  text("ex-lead", ex.lead);

  var badge = document.createElement("span");
  badge.className = "badge " + (ex.open ? "badge-open" : "badge-full");
  badge.textContent = ex.open ? "Є місця" : "Місць немає";
  $("ex-status").appendChild(badge);

  ex.about.forEach(function (p) {
    var el = document.createElement("p"); el.textContent = p; $("ex-about").appendChild(el);
  });
  ex.route.forEach(function (r) {
    var li = document.createElement("li"); li.textContent = r; $("ex-route").appendChild(li);
  });
  ex.bring.forEach(function (b) {
    var li = document.createElement("li"); li.textContent = b; $("ex-bring").appendChild(li);
  });

  text("ex-day", ex.day);
  text("ex-month", ex.month);
  text("ex-date", ex.date);
  text("ex-time", ex.time);
  text("ex-meet", ex.meet);
  text("ex-duration", ex.duration);
  text("ex-price", ex.price);
  $("ex-body").hidden = false;

  /* «Місць немає» — форма не приймає запис */
  if (!ex.open) {
    text("booking-title", "Запис закрито");
    $("booking-closed").hidden = false;
    $("booking-closed-actions").hidden = false;
    return;
  }

  /* ---------- Форма запису ---------- */
  var form = $("booking-form");
  form.hidden = false;

  var fields = {
    name: {
      input: $("f-name"), error: $("f-name-err"),
      check: function (v) {
        v = v.trim();
        if (!v) return "Вкажіть ім’я";
        if (v.length < 2) return "Ім’я занадто коротке";
        return "";
      }
    },
    phone: {
      input: $("f-phone"), error: $("f-phone-err"),
      check: function (v) {
        if (!v.trim()) return "Вкажіть телефон";
        if (!normalizePhone(v)) return "Перевірте номер: наприклад, +380 67 123 45 67";
        return "";
      }
    },
    people: {
      input: $("f-people"), error: $("f-people-err"),
      check: function (v) {
        v = String(v).trim();
        if (!v) return "Вкажіть кількість людей";
        if (!/^\d+$/.test(v)) return "Вкажіть ціле число";
        var n = Number(v);
        if (n < 1 || n > 30) return "Можна записати від 1 до 30 людей";
        return "";
      }
    }
  };

  /* Українські номери: +380XXXXXXXXX, 380XXXXXXXXX або 0XXXXXXXXX; пробіли, дужки й дефіси дозволені */
  function normalizePhone(v) {
    var digits = v.replace(/[\s()\-]/g, "");
    var m = digits.match(/^(?:\+?380|0)(\d{9})$/);
    return m ? "+380" + m[1] : null;
  }
  function formatPhone(p) {
    return p.replace(/^\+380(\d{2})(\d{3})(\d{2})(\d{2})$/, "+380 $1 $2 $3 $4");
  }

  function validate(key) {
    var f = fields[key];
    var msg = f.check(f.input.value);
    f.error.textContent = msg;
    f.error.hidden = !msg;
    if (msg) f.input.setAttribute("aria-invalid", "true");
    else f.input.removeAttribute("aria-invalid");
    return !msg;
  }

  /* Перевіряємо поле, коли користувач його залишає, і знімаємо помилку під час виправлення */
  Object.keys(fields).forEach(function (key) {
    var f = fields[key];
    f.input.addEventListener("blur", function () { if (f.input.value.trim()) validate(key); });
    f.input.addEventListener("input", function () {
      if (f.input.getAttribute("aria-invalid") === "true") validate(key);
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(fields).forEach(function (key) {
      if (!validate(key) && !firstBad) firstBad = fields[key].input;
    });
    if (firstBad) { firstBad.focus(); return; }

    var booking = {
      excursionId: ex.id,
      title: ex.title,
      date: ex.date + ", " + ex.time,
      meet: ex.meet,
      price: ex.price,
      name: fields.name.input.value.trim(),
      phone: formatPhone(normalizePhone(fields.phone.input.value)),
      people: Number(fields.people.input.value),
      createdAt: new Date().toISOString()
    };

    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = "Надсилаємо…";

    sendBooking(booking).then(function () {
      try { sessionStorage.setItem("lastBooking", JSON.stringify(booking)); } catch (err) {}
      window.location.href = "zapys-pidtverdzheno.html?id=" + encodeURIComponent(ex.id);
    });
  });

  /* TODO: надсилання заявки гіду в Telegram.
     Токен бота не можна зберігати в коді сайту, тому заявку має
     надсилати невеликий серверний обробник (наприклад, безкоштовна
     хмарна функція). Поки що заявка нікуди не надсилається. */
  function sendBooking(booking) {
    return Promise.resolve(booking);
  }
})();
