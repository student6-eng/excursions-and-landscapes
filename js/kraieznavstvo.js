/* Сторінка «Краєзнавство»: картки статей і блок «Чи знаєте ви?».
   Дані — window.ARTICLES і window.FACTS із js/data.js.
   Фільтр за темою — js/filter.js, підключений після цього скрипта. */
(function () {
  function $(x) { return document.getElementById(x); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- Статті ---------- */
  var list = $("filter-list");
  (window.ARTICLES || []).forEach(function (a, i) {
    var url = "article.html?id=" + encodeURIComponent(a.id);
    var card = el("article", "card article-card" + (i === 0 ? " article-featured" : ""));
    card.dataset.tema = a.tema;

    var ph = el("div", "ph");
    ph.setAttribute("role", "img");
    ph.setAttribute("aria-label", "Місце для ілюстрації до статті «" + a.title + "»");
    card.appendChild(ph);

    var body = el("div", "article-body");
    body.appendChild(el("span", "kicker", a.temaName + " · " + a.place));
    var h = el("h2", "h3");
    var link = el("a", null, a.title);
    link.href = url;
    h.appendChild(link);
    body.appendChild(h);
    body.appendChild(el("p", "small", a.excerpt));
    body.appendChild(el("span", "article-meta", a.date + " · " + a.minutes + " хв читання"));
    card.appendChild(body);

    list.appendChild(card);
  });

  /* ---------- Чи знаєте ви? ---------- */
  var facts = window.FACTS || [];
  if (facts.length) {
    $("fact-main-text").textContent = facts[0].text;
    $("fact-main-source").textContent = "Джерело: " + facts[0].source;
    $("fact-main").hidden = false;

    facts.slice(1).forEach(function (f) {
      var q = el("figure", "fact-paper");
      q.setAttribute("role", "listitem");
      q.appendChild(el("p", null, f.text));
      q.appendChild(el("footer", null, "Джерело: " + f.source));
      $("facts-more").appendChild(q);
    });
  }
})();
