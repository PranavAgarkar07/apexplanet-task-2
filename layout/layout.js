// Burger menu toggle
const burger = document.getElementById('navBurger');
const menu = document.getElementById('navMenu');

burger.addEventListener('click', () => {
  menu.classList.toggle('is-open');
});

// Close menu on link click (mobile)
menu.addEventListener('click', (e) => {
  if (e.target.classList.contains('nav-link')) {
    menu.classList.remove('is-open');
  }
});

// Active link on scroll
const links = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.block, .hero-section');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach((l) => {
          l.classList.toggle('active', l.getAttribute('href') === '#' + id);
        });
      }
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);

sections.forEach((s) => observer.observe(s));
