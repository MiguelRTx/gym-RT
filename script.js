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
  const sort = controls.querySelector("#product-sort");
  const clear = controls.querySelector("#clear-filters");
  const grid = document.querySelector("#productos");
  const collator = new Intl.Collator("es", {sensitivity: "base"});
  const status = controls.querySelector("#catalog-status");
  let active = "todos";

  function update() {
    const query = searchKey(search.value);
    const visibleOrder = [...cards];
    if (sort.value !== "default") {
      const direction = sort.value === "az" ? 1 : -1;
      visibleOrder.sort((a, b) => direction * collator.compare(a.dataset.name, b.dataset.name));
    }
    grid.append(...visibleOrder);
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

  function setCategory(category) {
    active = category;
    for (const option of buttons) {
      option.setAttribute("aria-pressed", String(option.dataset.filter === category));
    }
    update();
  }

  for (const button of buttons) {
    button.addEventListener("click", () => setCategory(button.dataset.filter));
  }

  search.addEventListener("input", update);
  sort.addEventListener("change", update);
  clear.addEventListener("click", () => {
    search.value = "";
    sort.value = "default";
    setCategory("todos");
    search.focus();
  });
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

function setupGallery() {
  const dialog = document.querySelector(".photo-dialog");
  const links = document.querySelectorAll("[data-gallery-photo]");
  if (!links.length || !dialog || typeof dialog.showModal !== "function") return;

  const image = dialog.querySelector("img");
  const caption = dialog.querySelector(".photo-caption");
  let trigger;

  for (const link of links) {
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      const source = link.querySelector("img");
      image.src = link.href;
      image.alt = source.alt;
      caption.textContent = source.alt;
      dialog.showModal();
    });
  }

  dialog.addEventListener("close", () => trigger?.focus());
}

function setupPlans() {
  const section = document.querySelector(".plan-picker");
  if (!section) return;

  const select = section.querySelector("#plan-select");
  const total = section.querySelector("#plan-total");
  const whatsapp = section.querySelector("#plan-whatsapp");

  function update() {
    const selected = select.selectedOptions[0];
    total.textContent = `Bs ${selected.dataset.price}`;
    whatsapp.href = selected.dataset.link;
  }

  select.addEventListener("change", update);
  update();
  section.hidden = false;
}

function minutes(time) {
  const [hours, mins] = time.split(":").map(Number);
  return hours * 60 + mins;
}

function setupSchedule() {
  const select = document.querySelector("#schedule-day");
  if (!select) return;

  const status = document.querySelector("#gym-status");
  const slots = document.querySelector("#functional-slots");
  const message = document.querySelector("#day-message");
  const localTime = new Intl.DateTimeFormat("es-BO", {
    timeZone: "America/La_Paz",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  });

  function now() {
    return Object.fromEntries(localTime.formatToParts().map(({type, value}) => [type, value]));
  }

  function updateStatus() {
    const {weekday, hour, minute} = now();
    const day = Array.from(select.options).find(option => option.value === weekday);
    if (!day) return;
    const current = minutes(`${hour}:${minute}`);
    const opens = minutes(day.dataset.open);
    const closes = minutes(day.dataset.close);
    const open = current >= opens && current < closes;
    status.dataset.open = String(open);
    status.textContent = open
      ? `Abierto ahora · hasta las ${day.dataset.close}`
      : current < opens
        ? `Cerrado · abre hoy a las ${day.dataset.open}`
        : "Cerrado por hoy";
    status.hidden = false;
  }

  function updateDay() {
    const selected = select.selectedOptions[0];
    const weekend = selected.value === "sábado" || selected.value === "domingo";
    slots.hidden = weekend;
    message.textContent = weekend
      ? `${selected.text}: sin clases de funcional. Gimnasio de ${selected.dataset.open} a ${selected.dataset.close}.`
      : `${selected.text}: 5 turnos de entrenamiento funcional.`;
  }

  const today = now().weekday;
  if (Array.from(select.options).some(option => option.value === today)) select.value = today;
  select.addEventListener("change", updateDay);
  updateDay();
  updateStatus();
  setInterval(updateStatus, 30000);
  select.closest("label").hidden = false;
  message.hidden = false;
}

setupNavigation();
setupCatalog();
setupPhoto();
setupPhoneCopy();
setupGallery();
setupPlans();
setupSchedule();
