/* Сторінка звіту: підсумок, цифри, галерея з переглядом фото,
   схвалені відгуки та форма відгуку. Дані — js/data.js, адреса report.html?id=... */
(function () {
  var reports = window.REPORTS || [];
  var id = new URLSearchParams(window.location.search).get("id");
  var r = reports.filter(function (x) { return x.id === id; })[0];

  function $(x) { return document.getElementById(x); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  if (!r) {
    $("page-title").textContent = "Звіт не знайдено";
    $("crumb-title").textContent = "Не знайдено";
    $("r-missing").hidden = false;
    document.title = "Звіт не знайдено — Екскурсії та краєзнавство";
    return;
  }

  /* ---------- Заголовок і цифри ---------- */
  document.title = r.title + " — звіт — Екскурсії та краєзнавство";
  $("crumb-title").textContent = r.title;
  $("r-kicker").textContent = r.temaName + " · " + r.city;
  $("page-title").textContent = r.title;
  $("r-date").textContent = r.date;
  $("r-meta").hidden = false;

  /* Лише виміряні цифри: порожні поля не показуємо */
  var stats = [
    ["учасників", r.people],
    ["км", r.km != null ? String(r.km).replace(".", ",") : null],
    ["тривалість", r.duration]
  ].filter(function (s) { return s[1] != null && s[1] !== ""; });
  stats.forEach(function (s) {
    var d = el("div");
    d.appendChild(el("dt", null, s[0]));
    d.appendChild(el("dd", null, s[1]));
    $("r-stats").appendChild(d);
  });
  $("r-stats").hidden = stats.length === 0;

  $("r-summary").textContent = r.summary;
  $("r-body").hidden = false;

  /* ---------- Відео ---------- */
  if (r.video || r.videoSrc) {
    var vf = $("r-video");
    if (r.videoSrc) {
      var v = el("video");
      v.src = r.videoSrc; v.controls = true; v.preload = "metadata";
      vf.appendChild(v);
    } else {
      var ph = el("div", "ph video");
      ph.setAttribute("role", "img");
      ph.setAttribute("aria-label", "Місце для відео з екскурсії");
      ph.appendChild(el("span", "ph-center", "Відео з’явиться після завантаження"));
      if (r.video) ph.appendChild(el("span", "duration", r.video));
      vf.appendChild(ph);
    }
    vf.appendChild(el("figcaption", "caption", "Відео з екскурсії «" + r.title + "»" + (r.video ? ", " + r.video : "")));
    vf.hidden = false;
  }

  /* ---------- Фото ---------- */
  var gallery = r.gallery || [];
  function media(item) {
    if (item.src) {
      var img = el("img");
      img.src = item.src; img.alt = item.alt || item.caption; img.loading = "lazy";
      return img;
    }
    var ph = el("div", "ph");
    ph.setAttribute("role", "img");
    ph.setAttribute("aria-label", "Місце для фото: " + item.caption);
    return ph;
  }
  gallery.forEach(function (item, i) {
    var fig = el("figure");
    var btn = el("button", "photo-open");
    btn.type = "button";
    btn.setAttribute("aria-label", "Відкрити фото " + (i + 1) + " з " + gallery.length + ": " + item.caption);
    btn.appendChild(media(item));
    btn.addEventListener("click", function () { openLightbox(i, btn); });
    fig.appendChild(btn);
    fig.appendChild(el("figcaption", "caption", item.caption));
    $("r-photos").appendChild(fig);
  });

  /* ---------- Перегляд фото ---------- */
  var lb = $("lightbox"), current = 0, opener = null;
  function showPhoto(i) {
    current = (i + gallery.length) % gallery.length;
    var item = gallery[current];
    var fig = $("lb-figure");
    fig.textContent = "";
    fig.appendChild(media(item));
    fig.appendChild(el("figcaption", null, item.caption));
    $("lb-counter").textContent = "Фото " + (current + 1) + " з " + gallery.length;
  }
  function openLightbox(i, from) {
    opener = from;
    showPhoto(i);
    if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
    $("lb-next").focus();
  }
  function closeLightbox() { lb.close ? lb.close() : lb.removeAttribute("open"); }
  $("lb-prev").addEventListener("click", function () { showPhoto(current - 1); });
  $("lb-next").addEventListener("click", function () { showPhoto(current + 1); });
  $("lb-close").addEventListener("click", closeLightbox);
  lb.addEventListener("close", function () { if (opener) opener.focus(); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });
  lb.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") showPhoto(current - 1);
    if (e.key === "ArrowRight") showPhoto(current + 1);
  });
  if (gallery.length < 2) { $("lb-prev").hidden = true; $("lb-next").hidden = true; }

  /* ---------- Схвалені відгуки ---------- */
  var reviews = (window.REVIEWS || []).filter(function (x) { return x.reportId === r.id; });
  if (reviews.length) {
    reviews.forEach(function (rv) {
      var q = el("blockquote", "review");
      q.appendChild(el("p", null, rv.text));
      var f = el("footer");
      f.appendChild(el("cite", null, rv.name));
      if (rv.date) f.appendChild(document.createTextNode(", " + rv.date));
      q.appendChild(f);
      $("r-reviews").appendChild(q);
    });
    $("r-reviews").hidden = false;
  } else {
    $("r-reviews-none").hidden = false;
  }

  /* ---------- Форма відгуку ---------- */
  var form = $("review-form");
  var MAX = 1000;
  var fields = {
    name: {
      input: $("rv-name"), error: $("rv-name-err"),
      check: function (inp) {
        var v = inp.value.trim();
        if (!v) return "Вкажіть ім’я";
        if (v.length < 2) return "Ім’я занадто коротке";
        return "";
      }
    },
    text: {
      input: $("rv-text"), error: $("rv-text-err"),
      check: function (inp) {
        var v = inp.value.trim();
        if (!v) return "Напишіть кілька слів про екскурсію";
        if (v.length < 10) return "Відгук занадто короткий: додайте хоча б одне речення";
        if (v.length > MAX) return "Відгук задовгий: не більше " + MAX + " символів";
        return "";
      }
    },
    consent: {
      input: $("rv-consent"), error: $("rv-consent-err"),
      check: function (inp) { return inp.checked ? "" : "Без згоди ми не зможемо показати відгук на сайті"; }
    }
  };

  function validate(key) {
    var f = fields[key];
    var msg = f.check(f.input);
    f.error.textContent = msg;
    f.error.hidden = !msg;
    if (msg) f.input.setAttribute("aria-invalid", "true");
    else f.input.removeAttribute("aria-invalid");
    return !msg;
  }
  Object.keys(fields).forEach(function (key) {
    var f = fields[key];
    var evt = f.input.type === "checkbox" ? "change" : "input";
    f.input.addEventListener(evt, function () {
      if (f.input.getAttribute("aria-invalid") === "true") validate(key);
    });
  });

  var counter = $("rv-text-count");
  fields.text.input.addEventListener("input", function () {
    counter.textContent = fields.text.input.value.length + " / " + MAX;
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(fields).forEach(function (key) {
      if (!validate(key) && !firstBad) firstBad = fields[key].input;
    });
    if (firstBad) { firstBad.focus(); return; }

    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = "Надсилаємо…";

    var review = {
      reportId: r.id,
      reportTitle: r.title,
      name: fields.name.input.value.trim(),
      text: fields.text.input.value.trim(),
      consent: true,
      createdAt: new Date().toISOString()
    };

    /* Бот заповнив приховане поле — тихо «приймаємо», але нікуди не надсилаємо */
    var isBot = $("rv-site").value !== "";
    (isBot ? Promise.resolve() : sendReview(review)).then(function () {
      form.hidden = true;
      var ok = $("review-success");
      ok.hidden = false;
      ok.focus();
    });
  });

  /* TODO: надсилання відгуку гіду на перегляд (наприклад, у Telegram через
     серверний обробник). Схвалені відгуки гід додає до window.REVIEWS.
     Поки що відгук нікуди не надсилається. */
  function sendReview(review) {
    return Promise.resolve(review);
  }

  /* Перехід за посиланням #galereia з картки звіту */
  if (window.location.hash === "#galereia") {
    requestAnimationFrame(function () { $("galereia").scrollIntoView(); });
  }
})();
