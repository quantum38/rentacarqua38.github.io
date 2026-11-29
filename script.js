// 1. Podaci o vozilima: lako dodaš novi auto samo dodavanjem reda
const cars = [
  { name: "Dacia Sandero",   cat: "Ekonomik",  price: 25, seats: 5, gear: "Manuelni",   fuel: "Benzin", img: "images/sandero.webp", color: "#8fa0bb" },
  { name: "Škoda Fabia",     cat: "Ekonomik",  price: 28, seats: 5, gear: "Manuelni",   fuel: "Benzin", img: "images/fabia.webp", color: "#e8483c" },
  { name: "VW Golf 8",       cat: "Porodični", price: 38, seats: 5, gear: "Automatik",  fuel: "Dizel",  img: "images/golf.webp", color: "#3f84d6" },
  { name: "Škoda Octavia",   cat: "Porodični", price: 45, seats: 5, gear: "Automatik",  fuel: "Dizel",  img: "images/octavia.webp", color: "#6d7d96" },
  { name: "Dacia Duster",    cat: "SUV",       price: 48, seats: 5, gear: "Manuelni",   fuel: "Dizel",  img: "images/duster.webp", color: "#c0914a" },
  { name: "Toyota RAV4",     cat: "SUV",       price: 65, seats: 5, gear: "Automatik",  fuel: "Hibrid", img: "images/rav4.webp", color: "#2fae8a" },
  { name: "BMW serija 3",    cat: "Premium",   price: 85, seats: 5, gear: "Automatik",  fuel: "Dizel",  img: "images/bmw3.webp", color: "#566580" },
  { name: "Mercedes C klasa",cat: "Premium",   price: 95, seats: 5, gear: "Automatik",  fuel: "Dizel",  img: "images/mercedes-c.webp", color: "#c3cad6" }
];

const fleet = document.getElementById("fleet");
const select = document.getElementById("carSelect");
const startEl = document.getElementById("start");
const endEl = document.getElementById("end");
const startDisplay = document.getElementById("start-display");
const endDisplay = document.getElementById("end-display");
const totalEl = document.getElementById("total");
const msg = document.getElementById("msg");

// 2. Crtanje kartica (po izabranoj kategoriji)
function renderFleet(cat) {
  const list = cat === "Svi" ? cars : cars.filter(c => c.cat === cat);
  fleet.innerHTML = list.map(c => `
    <article class="car">
      <div class="car-img${c.img ? ' has-photo' : ''}">${c.img ? `<img src="${c.img}" alt="${c.name}" loading="lazy">` : `<svg style="color:${c.color}" role="img" aria-label="${c.name}"><use href="#car"/></svg>`}</div>
      <div class="car-body">
        <h3>${c.name}</h3>
        <span class="cat">${c.cat}</span>
        <div class="specs"><span>${c.seats} mesta</span><span>${c.gear}</span><span>${c.fuel}</span></div>
        <div class="car-foot">
          <span class="price">${c.price} €<small> / dan</small></span>
          <button class="btn" data-car="${c.name}">Rezerviši</button>
        </div>
      </div>
    </article>`).join("");
}

// 3. Filter dugmad
document.getElementById("filters").addEventListener("click", e => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  chip.classList.add("active");
  renderFleet(chip.dataset.cat);
});

// 4. Dugme "Rezerviši" na kartici bira auto u formi i skroluje do nje
fleet.addEventListener("click", e => {
  const btn = e.target.closest("[data-car]");
  if (!btn) return;
  select.value = btn.dataset.car;
  updateTotal();
  document.getElementById("rezervacija").scrollIntoView({ behavior: "smooth" });
});

// 5. Forma: padajuća lista vozila i minimalni datum (danas)
select.innerHTML = cars.map(c => `<option>${c.name}</option>`).join("");
const now = new Date();
const twoDigits = value => String(value).padStart(2, "0");
const today = [now.getFullYear(), twoDigits(now.getMonth() + 1), twoDigits(now.getDate())].join("-");
startEl.min = endEl.min = today;

// 6. Računanje cene: broj dana x cena po danu
function updateTotal() {
  const car = cars.find(c => c.name === select.value);
  const start = new Date(startEl.value);
  const end = new Date(endEl.value);
  if (!car || !startEl.value || !endEl.value || end <= start) { totalEl.textContent = "–"; return null; }
  const days = Math.ceil((end - start) / 86400000);
  totalEl.textContent = `${days * car.price} € (${days} ${days === 1 ? "dan" : "dana"})`;
  return days;
}
function formatDate(value) {
  return value ? value.split("-").reverse().join("/") : "";
}

function parseDate(value) {
  const input = value.trim().replaceAll(".", "/");
  const parts = input.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
    || input.match(/^(\d{2})(\d{2})(\d{4})$/);
  if (!parts) return "";
  const [, day, month, year] = parts;
  const iso = [year, twoDigits(month), twoDigits(day)].join("-");
  const date = new Date(iso);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === iso ? iso : "";
}

function refreshDates() {
  endEl.min = startEl.value >= today ? startEl.value : today;
  updateTotal();
}

select.addEventListener("change", updateTotal);
for (const [display, calendar] of [[startDisplay, startEl], [endDisplay, endEl]]) {
  display.addEventListener("input", () => {
    calendar.value = parseDate(display.value);
    display.classList.remove("bad");
    refreshDates();
  });
  display.addEventListener("blur", () => {
    if (calendar.value) display.value = formatDate(calendar.value);
  });
  calendar.addEventListener("change", () => {
    display.value = formatDate(calendar.value);
    display.classList.remove("bad");
    refreshDates();
  });
}

// 7. Slanje zahteva za rezervaciju preko Formspree
document.getElementById("booking").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  if (button.disabled) return;
  msg.className = "msg";
  const fields = [startDisplay, endDisplay, document.getElementById("name"), document.getElementById("phone")];
  startEl.value = parseDate(startDisplay.value);
  endEl.value = parseDate(endDisplay.value);
  fields.forEach(f => f.classList.toggle("bad", !f.value.trim()));
  if (fields.some(f => !f.value.trim())) { msg.textContent = "Popunite sva polja."; return; }
  if (!startEl.value || !endEl.value) {
    startDisplay.classList.toggle("bad", !startEl.value);
    endDisplay.classList.toggle("bad", !endEl.value);
    msg.textContent = "Unesite važeći datum u formatu dd/mm/yyyy.";
    return;
  }
  startDisplay.value = formatDate(startEl.value);
  endDisplay.value = formatDate(endEl.value);
  if (startEl.validity.rangeUnderflow) {
    startDisplay.classList.add("bad");
    msg.textContent = "Izaberite datum preuzimanja koji nije prošao.";
    return;
  }
  if (!updateTotal()) {
    startDisplay.classList.add("bad");
    endDisplay.classList.add("bad");
    msg.textContent = "Datum povratka mora biti posle preuzimanja.";
    return;
  }

  const request = {
    _subject: "Dnd X — zahtev za rezervaciju",
    "Vozilo": select.value,
    "Preuzimanje": startEl.value,
    "Vraćanje": endEl.value,
    "Ime i prezime": fields[2].value.trim(),
    "Telefon": fields[3].value.trim(),
    "Ukupna cena": totalEl.textContent
  };

  button.disabled = true;
  msg.textContent = "Slanje zahteva…";
  try {
    const response = await fetch("https://formspree.io/f/xgakjweo", {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(request)
    });
    if (!response.ok) throw new Error("Formspree nije prihvatio zahtev.");

    form.reset();
    endEl.min = today;
    updateTotal();
    msg.className = "msg ok";
    msg.textContent = "Zahtev je poslat. Kontaktiraćemo vas radi potvrde rezervacije.";
  } catch {
    msg.textContent = "Zahtev nije poslat. Pokušajte ponovo ili nas pozovite.";
  } finally {
    button.disabled = false;
  }
});

renderFleet("Svi");

// 8. Izbor izgleda sajta
const picker = document.getElementById("theme-picker");
const root = document.documentElement;
const themeColor = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  root.dataset.theme = theme;
  themeColor.content = getComputedStyle(root).getPropertyValue("--chrome").trim();
}

picker.value = root.dataset.theme || "sport";
applyTheme(picker.value);
picker.closest("label").hidden = false;
picker.addEventListener("change", () => {
  applyTheme(picker.value);
  try { localStorage.setItem("theme", picker.value); } catch {}
});
