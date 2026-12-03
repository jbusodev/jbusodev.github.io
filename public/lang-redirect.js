// Runs before the page renders, only on the English root page.
// A language picked in the switcher (saved in localStorage) always wins;
// otherwise the browser's preferred language decides on the first visit.
(function () {
  try {
    var path = location.pathname;
    if (path !== "/" && path !== "/index.html") return;
    var supported = ["en", "fr", "de", "es"];
    var target = localStorage.getItem("lang");
    if (!target) {
      var prefs = navigator.languages || [navigator.language || ""];
      for (var i = 0; i < prefs.length; i++) {
        var code = String(prefs[i] || "").slice(0, 2).toLowerCase();
        if (supported.indexOf(code) !== -1) {
          target = code;
          break;
        }
      }
    }
    if (target && target !== "en" && supported.indexOf(target) !== -1) {
      location.replace("/" + target + "/" + location.search + location.hash);
    }
  } catch (e) {}
})();
