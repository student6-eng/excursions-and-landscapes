/* Сторінка «Звіти»: картки проведених екскурсій і підсумкові цифри.
   Дані — window.REPORTS із js/data.js. Фільтр за темою — js/filter.js,
   він підключається після цього скрипта й працює з уже створеними картками. */
(function () {
  var reports = window.REPORTS || [];
  var list = document.getElementById("filter-list");
  if (!list) return;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function num(n) { return String(n).replace(".", ","); }
  function plural(n, forms) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return forms[0];
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1];
    return forms[2];
  }

  reports.forEach(function (r) {
    var url = "report.html?id=" + encodeURIComponent(r.id);
    var card = el("article", "card report-card");
    card.dataset.tema = r.tema;

    var photo = el("div", "ph report-photo");
    photo.setAttribute("role", "img");
    photo.setAttribute("aria-label", "Місце для фото: " + r.title);
    photo.appendChild(el("span", "ph-label", "Фото з екскурсії"));
    card.appendChild(photo);

    var meta = el("div", "report-meta");
    meta.appendChild(el("span", "badge badge-done", "Проведено"));
    meta.appendChild(el("span", "caption", r.date + " · " + r.temaName + " · " + r.city));
    card.appendChild(meta);

    var h = el("h2", "h3");
    var a = el("a", null, r.title); a.href = url;
    h.appendChild(a);
    card.appendChild(h);

    card.appendChild(el("p", "small", r.summary));

    /* Лише виміряні цифри: порожні поля не показуємо */
    var stats = [
      ["учасників", r.people],
      ["км", r.km != null ? num(r.km) : null],
      ["тривалість", r.duration]
    ].filter(function (s) { return s[1] != null && s[1] !== ""; });
    if (stats.length) {
      var dl = el("dl", "stats");
      stats.forEach(function (s) {
        var d = el("div");
        d.appendChild(el("dt", null, s[0]));
        d.appendChild(el("dd", null, s[1]));
        dl.appendChild(d);
      });
      card.appendChild(dl);
    }

    var media = [];
    if (r.photos) media.push(r.photos + " " + plural(r.photos, ["фото", "фото", "фото"]));
    if (r.video) media.push("відео " + r.video);
    if (media.length) card.appendChild(el("span", "media-count", media.join(" · ")));

    var btn = el("a", "btn btn-secondary", r.video ? "Дивитися фото та відео" : "Дивитися фото");
    btn.href = url + "#galereia";
    card.appendChild(btn);

    list.appendChild(card);
  });

  /* Підсумкові цифри */
  if (reports.length) {
    var people = reports.reduce(function (s, r) { return s + (r.people || 0); }, 0);
    var cities = {};
    reports.forEach(function (r) { cities[r.city] = true; });
    document.getElementById("t-count").textContent = reports.length;
    document.getElementById("t-people").textContent = people;
    document.getElementById("t-cities").textContent = Object.keys(cities).length;
    document.getElementById("totals").hidden = false;
  }
})();
