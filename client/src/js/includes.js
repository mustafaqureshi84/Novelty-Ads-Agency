// Simple dynamic loader for components — executes scripts inside fetched HTML and resolves relative script src
async function loadComponent(targetId, path) {
  const el = document.getElementById(targetId);
  if (!el) return Promise.resolve();

  try {
    const res = await fetch(path);
    if (!res.ok) throw new Error('Failed to load: ' + path);
    const text = await res.text();

    // Parse into a temp container so we can extract scripts
    const temp = document.createElement('div');
    temp.innerHTML = text;

    // Insert non-script content
    // Remove any <script> nodes from temp before inserting into DOM (we'll execute them separately)
    const scripts = Array.from(temp.querySelectorAll('script'));
    scripts.forEach(s => s.parentNode && s.parentNode.removeChild(s));
    el.innerHTML = temp.innerHTML;

    // Execute scripts found in the fetched HTML (inline scripts and external)
    const baseForRelative = new URL(path, window.location.href).href; // base to resolve relative script src

    for (const s of scripts) {
      const newScript = document.createElement('script');
      if (s.src) {
        // Resolve relative to component path
        try {
          newScript.src = new URL(s.getAttribute('src'), baseForRelative).href;
        } catch (err) {
          newScript.src = s.src; // fallback
        }
        // Preserve async/defer if present
        if (s.async) newScript.async = true;
        if (s.defer) newScript.defer = true;
        // Append and wait for external script to load before continuing
        await new Promise((resolve, reject) => {
          newScript.onload = resolve;
          newScript.onerror = () => {
            console.error('Failed to load external script:', newScript.src);
            resolve(); // don't block on failure
          };
          document.head.appendChild(newScript);
        });
      } else {
        // Inline script: copy text and run
        newScript.textContent = s.textContent;
        document.head.appendChild(newScript);
        // no need to await inline script
      }
    }

    return Promise.resolve();
  } catch (err) {
    console.error(err);
    el.innerHTML = '<!-- failed to load ' + path + ' -->';
    return Promise.reject(err);
  }
}

// Initialize FAQ behavior (keeps same logic as your original script but a little more robust)
function initFaq() {
  const faqItems = document.querySelectorAll('.faq-section .faq-p');
  if (!faqItems || faqItems.length === 0) return;

  faqItems.forEach(item => {
    const toggleButton = item.querySelector('.faq');
    if (!toggleButton) return;

    // Ensure aria-expanded matches initial state
    toggleButton.setAttribute('aria-expanded', item.classList.contains('active') ? 'true' : 'false');

    const handleToggle = () => {
      const isActive = item.classList.contains('active');

      // Close all other FAQ items
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          const otherToggle = otherItem.querySelector('.faq');
          if (otherToggle) otherToggle.setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle current item
      if (isActive) {
        item.classList.remove('active');
        toggleButton.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('active');
        toggleButton.setAttribute('aria-expanded', 'true');
      }
    };

    // Click handler
    toggleButton.addEventListener('click', handleToggle);

    // Keyboard accessibility — support Enter and Space
    toggleButton.addEventListener('keydown', function(e) {
      const key = e.key || e.keyCode;
      if (key === 'Enter' || key === ' ' || key === 'Spacebar' || key === 13 || key === 32) {
        e.preventDefault();
        handleToggle();
      }
    });
  });
}

// Load components sequentially and then initialize features that depend on them
(async function bootstrapComponents() {
  try {
    // Adjust paths if your index.html location differs — these match what you had originally
    await loadComponent('site-header', '../src/components/header.html');
    await loadComponent('hero', '../src/components/herohome.html');
    await loadComponent('logo-scrolling-bar', '../src/components/logo-scrolling-bar.html');
    await loadComponent('service', '../src/components/services.html');
    await loadComponent('ourwork', '../src/components/our-work.html');
    await loadComponent('testimonials', '../src/components/testimonial.html');
    await loadComponent('casestudy', '../src/components/case-study.html');
    await loadComponent('faqs', '../src/components/faq.html');
    await loadComponent('aboutus', '../src/components/about-us.html');
    await loadComponent('footer', '../src/components/footer.html');

    // After components loaded, run initializers
    try {
      initFaq(); // our centralized initializer
    } catch (err) {
      console.warn('initFaq() failed or not defined in includes.js (it should be):', err);
    }
  } catch (err) {
    console.error('Error loading components:', err);
  }
})();
