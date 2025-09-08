// faq.js
function initFaq() {
  const faqItems = document.querySelectorAll('.faq-section .faq-p');
  if (!faqItems || faqItems.length === 0) return;

  faqItems.forEach(item => {
    const toggleButton = item.querySelector('.faq');
    if (!toggleButton) return;

    toggleButton.setAttribute('aria-expanded', item.classList.contains('active') ? 'true' : 'false');

    const handleToggle = () => {
      const isActive = item.classList.contains('active');
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          const otherToggle = otherItem.querySelector('.faq');
          if (otherToggle) otherToggle.setAttribute('aria-expanded', 'false');
        }
      });

      if (isActive) {
        item.classList.remove('active');
        toggleButton.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('active');
        toggleButton.setAttribute('aria-expanded', 'true');
      }
    };

    toggleButton.addEventListener('click', handleToggle);
    toggleButton.addEventListener('keydown', function(e) {
      const key = e.key || e.keyCode;
      if (key === 'Enter' || key === ' ' || key === 'Spacebar' || key === 13 || key === 32) {
        e.preventDefault();
        handleToggle();
      }
    });
  });
}

// If the script is loaded after HTML, initialize automatically
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFaq);
} else {
  initFaq();
}
