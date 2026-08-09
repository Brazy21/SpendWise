// ==========================================================
// SpendWise - main.js
// Just handles the mobile navbar toggle. Nothing fancy.
// ==========================================================

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

menuBtn.addEventListener("click", () => {
  navLinks.classList.toggle("show");
});

// close the menu automatically when a link is clicked (mobile)
const links = navLinks.querySelectorAll("a");
links.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("show");
  });
});