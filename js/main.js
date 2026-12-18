// =========================================================
// EPISODE III — LIVE DEMO 4: DATA AND ANIMATION
// New compared to demo 3:
//   • projects loaded from data/projects.json with fetch
//   • filter buttons
//   • theme saved in localStorage
//   • sections revealed on scroll with IntersectionObserver
// ⚠ fetch needs a server: open with Live Server, not with a double click.
// =========================================================

// ---------------------------------------------------------
// 1. MOBILE MENU (same as demo 3)
// ---------------------------------------------------------
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector("#main-nav");

menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", isOpen);
  menuButton.textContent = isOpen ? "Close" : "Menu";
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.textContent = "Menu";
  });
});

// ---------------------------------------------------------
// 2. THEME — now remembered with localStorage
// ---------------------------------------------------------
const themeButton = document.querySelector(".theme-toggle");

// on page load: restore the saved choice
if (localStorage.getItem("theme") === "light") {
  document.body.classList.add("light");
}

themeButton.addEventListener("click", () => {
  document.body.classList.toggle("light");
  const isLight = document.body.classList.contains("light");
  localStorage.setItem("theme", isLight ? "light" : "dark");
});

// ---------------------------------------------------------
// 3. PROJECTS — fetch the JSON, render, filter
// ---------------------------------------------------------
const cardsContainer = document.querySelector(".cards");
const filterButtons = document.querySelectorAll(".filter");
let allProjects = []; // filled after fetch

function createCard(project) {
  const article = document.createElement("article");

  const img = document.createElement("img");
  img.src = project.image;
  img.alt = project.alt;
  img.loading = "lazy";

  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = `${project.category} · ${project.year}`;

  const h3 = document.createElement("h3");
  h3.textContent = project.title;

  const p = document.createElement("p");
  p.textContent = project.text;

  const link = document.createElement("a");
  link.href = project.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "See the project";

  article.append(img, tag, h3, p, link);
  return article;
}

function renderProjects(list) {
  cardsContainer.innerHTML = ""; // empty the container (no user input here)
  list.forEach((project) => cardsContainer.append(createCard(project)));
}

async function loadProjects() {
  cardsContainer.innerHTML = '<p class="status">Loading projects…</p>';
  try {
    const response = await fetch("data/projects.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    allProjects = await response.json();
    console.log("Loaded", allProjects.length, "projects", allProjects);
    renderProjects(allProjects);
  } catch (error) {
    console.error("Could not load the projects:", error);
    cardsContainer.innerHTML = '<p class="status">Projects could not be loaded. Are you using Live Server?</p>';
  }
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;

    // highlight the active button
    filterButtons.forEach((btn) => btn.classList.remove("is-active"));
    button.classList.add("is-active");

    // filter() returns a NEW array: allProjects stays untouched
    const list = category === "all"
      ? allProjects
      : allProjects.filter((project) => project.category === category);

    renderProjects(list);
  });
});

if (cardsContainer) loadProjects();

// ---------------------------------------------------------
// 4. CONTACT FORM (same as demo 3)
// ---------------------------------------------------------
const form = document.querySelector("#contact-form");

function showError(input, message) {
  const error = document.querySelector(`#${input.id}-error`);
  error.textContent = message;
  input.classList.toggle("invalid", message !== "");
}

if (form) {
  const fields = form.elements;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let valid = true;

    [fields.name, fields.surname].forEach((input) => {
      const empty = input.value.trim() === "";
      showError(input, empty ? "This field is required" : "");
      if (empty) valid = false;
    });

    const email = fields.email.value.trim();
    const emailOk = email.includes("@") && email.includes(".");
    showError(fields.email, emailOk ? "" : "Please enter a valid email");
    if (!emailOk) valid = false;

    showError(fields.privacy, fields.privacy.checked ? "" : "Please accept the privacy policy");
    if (!fields.privacy.checked) valid = false;

    if (valid) {
      form.querySelector(".success").hidden = false;
      form.reset();
    }
  });
}

// ---------------------------------------------------------
// 5. SCROLL REVEAL — IntersectionObserver
// ---------------------------------------------------------
const sections = document.querySelectorAll("main > section:not(:first-child)");

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target); // animate only once
    }
  });
}, { threshold: 0.15 });

sections.forEach((section) => {
  section.classList.add("reveal");
  observer.observe(section);
});

// ---------------------------------------------------------
// 6. FOOTER YEAR
// ---------------------------------------------------------
document.querySelectorAll(".year").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// =========================================================
// LIVE DEMO STEPS
// 1. DevTools → Network: reload and find the projects.json request (200)
// 2. Open data/projects.json, add a project, save: a new card appears
// 3. Break the file name in fetch(): show the 404 and the error message
// 4. Click the filters; console.log(list) inside the listener
// 5. Switch to light, reload: the choice is remembered
//    (DevTools → Application → Local Storage)
// 6. Scroll slowly: sections fade in once
// =========================================================
