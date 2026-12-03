const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector("#menu");
const narrowScreen = window.matchMedia("(max-width: 760px)");

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  menu.hidden = narrowScreen.matches;
}

function updateNavigation() {
  menuButton.hidden = !narrowScreen.matches;
  closeMenu();
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menu.hidden = isOpen;
  menuButton.setAttribute("aria-expanded", String(!isOpen));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuButton.focus();
  }
});

narrowScreen.addEventListener("change", updateNavigation);
updateNavigation();
