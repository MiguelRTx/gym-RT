function setupNavigation() {
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.querySelector("#menu");
  const mobile = window.matchMedia("(max-width: 760px)");

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    menu.hidden = mobile.matches && !open;
  }

  function sync() {
    toggle.hidden = !mobile.matches;
    setOpen(false);
  }

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") === "false"));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
  mobile.addEventListener("change", sync);
  sync();
}

function searchKey(text) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("es").trim();
}

function setupCatalog() {
  const controls = document.querySelector(".catalog-controls");
  if (!controls) return;

  const cards = Array.from(document.querySelectorAll(".product[data-category]"));
  const buttons = Array.from(controls.querySelectorAll("[data-filter]"));
  const search = controls.querySelector("#product-search");
  const status = controls.querySelector("#catalog-status");
  let active = "todos";

  function update() {
    const query = searchKey(search.value);
    let count = 0;

    for (const card of cards) {
      const category = card.dataset.category;
      const matches = (active === "todos" || category === active) && searchKey(card.textContent).includes(query);
      card.hidden = !matches;
      count += Number(matches);
    }

    if (count === 0) {
      status.textContent = "No encontramos productos. Probá con otra búsqueda o categoría.";
    } else {
      status.textContent = count === 1 ? "1 producto" : `${count} productos`;
    }
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      active = button.dataset.filter;
      for (const option of buttons) {
        option.setAttribute("aria-pressed", String(option === button));
      }
      update();
    });
  }

  search.addEventListener("input", update);
  update();
  controls.hidden = false;
}

function setupPhoto() {
  const button = document.querySelector("[data-photo-open]");
  const dialog = document.querySelector(".photo-dialog");
  if (!button || !dialog || typeof dialog.showModal !== "function") return;

  const image = document.querySelector(".gym-photo");
  button.addEventListener("click", () => {
    dialog.querySelector("img").src = image.currentSrc || image.src;
    dialog.showModal();
  });
  dialog.addEventListener("close", () => button.focus());
  button.hidden = false;
}

function setupPhoneCopy() {
  const button = document.querySelector("[data-copy-phone]");
  if (!button || !navigator.clipboard?.writeText) return;

  const phone = document.querySelector(".phone");
  const status = document.querySelector("#copy-status");
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(phone.textContent.trim());
      status.textContent = "Número copiado.";
    } catch {
      status.textContent = "No se pudo copiar. El número está arriba.";
    }
  });
  button.hidden = false;
}

setupNavigation();
setupCatalog();
setupPhoto();
setupPhoneCopy();
