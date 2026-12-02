/* Спільний фільтр карток за темою (сторінки «Екскурсії» і «Звіти»).
   Тема зберігається в адресі (?tema=istoriia), тож посиланнями з головної
   можна відкрити сторінку одразу з потрібним фільтром.
   Налаштування — атрибути списку #filter-list:
     data-nouns="екскурсія,екскурсії,екскурсій"  форми слова для 1, 2–4, 5+
     data-all="Показано всі екскурсії"           текст, коли вибрано всі теми */
(function () {
  var filter = document.getElementById("topic-filter");
  var list = document.getElementById("filter-list");
  var empty = document.getElementById("filter-empty");
  var results = document.getElementById("results");
  if (!filter || !list) return;

  var cards = Array.prototype.slice.call(list.querySelectorAll("[data-tema]"));
  var buttons = Array.prototype.slice.call(filter.querySelectorAll("button[data-filter]"));

  var nouns = (list.dataset.nouns || "екскурсія,екскурсії,екскурсій").split(",");
  var allText = list.dataset.all || "Показано всі екскурсії";

  function plural(n) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return nouns[0];
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return nouns[1];
    return nouns[2];
  }

  /* Кількість анонсів біля кожної теми */
  buttons.forEach(function (btn) {
    var key = btn.dataset.filter;
    var n = key === "all" ? cards.length : cards.filter(function (c) { return c.dataset.tema === key; }).length;
    var span = document.createElement("span");
    span.className = "count";
    span.textContent = n;
    span.setAttribute("aria-label", n + " " + plural(n));
    btn.appendChild(span);
  });

  function apply(key, updateUrl) {
    var valid = buttons.some(function (b) { return b.dataset.filter === key; });
    if (!valid) key = "all";

    var shown = 0;
    cards.forEach(function (card) {
      var match = key === "all" || card.dataset.tema === key;
      card.hidden = !match;
      if (match) shown++;
    });

    var label = "";
    buttons.forEach(function (b) {
      var active = b.dataset.filter === key;
      b.setAttribute("aria-pressed", String(active));
      if (active) label = b.firstChild.textContent.trim();
    });

    empty.hidden = shown !== 0;
    list.hidden = shown === 0;
    results.textContent = key === "all"
      ? allText + ": " + shown
      : "Тема «" + label + "»: " + shown + " " + plural(shown);

    if (updateUrl && window.history && history.replaceState) {
      var url = new URL(window.location.href);
      if (key === "all") url.searchParams.delete("tema");
      else url.searchParams.set("tema", key);
      history.replaceState(null, "", url);
    }
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-filter]");
    if (!btn) return;
    apply(btn.dataset.filter, true);
    if (btn.closest("#filter-empty")) {
      var first = filter.querySelector('button[data-filter="all"]');
      if (first) first.focus();
    }
  });

  var start = new URLSearchParams(window.location.search).get("tema") || "all";
  apply(start, false);
})();
