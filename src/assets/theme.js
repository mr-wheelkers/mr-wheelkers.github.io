// Theme toggle. Without JS the page follows the system setting and the button stays hidden.
(function () {
  var root = document.documentElement;
  var btn = document.querySelector(".theme-btn");
  if (!btn) return;
  var media = window.matchMedia("(prefers-color-scheme: light)");
  function current() {
    return root.dataset.theme || (media.matches ? "light" : "dark");
  }
  function render() {
    var light = current() === "light";
    btn.querySelector(".theme-label").textContent = light ? "Dark theme" : "Light theme";
  }
  btn.hidden = false;
  render();
  btn.addEventListener("click", function () {
    var next = current() === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    render();
  });
  media.addEventListener("change", render);
})();
