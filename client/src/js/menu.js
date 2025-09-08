// Basic mobile toggle & accessible mega-menu behavior
document.addEventListener('click', (e) => {
// mobile menu toggle
const mobileToggle = document.getElementById('mobile-toggle');
const mobileMenu = document.getElementById('mobile-menu');
if (mobileToggle && mobileToggle.contains(e.target)) {
mobileMenu.classList.toggle('hidden');
}


// Simple: close mobile menu when clicking outside
if (mobileMenu && !mobileMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
mobileMenu.classList.add('hidden');
}
});


// If you want the mega-menu to open on click (not just hover) for accessibility,
// you can implement optional toggling here.