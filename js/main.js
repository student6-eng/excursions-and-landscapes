/* Екскурсії та краєзнавство — спільний скрипт сторінок */
(function () {
  var root = document.documentElement;

  /* ---- Тема оформлення: системна за замовчуванням, вибір користувача запам'ятовується ---- */
  var themeBtn = document.getElementById("theme-toggle");
  var mq = window.matchMedia("(prefers-color-scheme: dark)");

  function currentTheme() {
    return root.dataset.theme || (mq.matches ? "dark" : "light");
  }
  function syncThemeButton() {
    if (!themeBtn) return;
    var dark = currentTheme() === "dark";
    themeBtn.querySelector(".icon-moon").hidden = dark;
    themeBtn.querySelector(".icon-sun").hidden = !dark;
    themeBtn.setAttribute("aria-label", dark ? "Увімкнути світлу тему" : "Увімкнути темну тему");
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
      syncThemeButton();
    });
    mq.addEventListener && mq.addEventListener("change", syncThemeButton);
    syncThemeButton();
  }

  /* ---- Мобільне меню ---- */
  var menuBtn = document.getElementById("menu-toggle");
  var nav = document.getElementById("main-nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.focus();
      }
    });
  }

  /* ---- Рік у підвалі ---- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
