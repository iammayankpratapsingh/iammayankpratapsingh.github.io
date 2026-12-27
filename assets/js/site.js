// Shared navigation and reading progress.
const menuButton = document.querySelector(".mb");
const menu = document.getElementById("mm");
function showMenu(open) {
  menu.classList.toggle("on", open);
  if (open) menu.scrollTop = 0;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "Close" : "Menu";
  document.body.classList.toggle("menu-open", open);
}
menuButton.addEventListener("click", () => showMenu(!menu.classList.contains("on")));
menu.addEventListener("click", () => showMenu(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("on")) {
    showMenu(false);
    menuButton.focus();
  }
});
matchMedia("(min-width: 901px)").addEventListener("change", () => showMenu(false));

const progress = document.querySelector(".sbar");
function updateProgress() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${distance > 0 ? scrollY / distance : 0})`;
}
addEventListener("scroll", updateProgress, { passive: true });
addEventListener("resize", updateProgress);
addEventListener("load", updateProgress);
updateProgress();
