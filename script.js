document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // --- Theme Toggle Logic ---
  const themeToggleBtn = document.getElementById('theme-toggle');
  const body = document.body;

  // Load theme preference from localStorage or default to system preference
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
    body.classList.remove('light-theme');
    body.classList.add('dark-theme');
  } else {
    body.classList.remove('dark-theme');
    body.classList.add('light-theme');
  }

  themeToggleBtn.addEventListener('click', () => {
    if (body.classList.contains('light-theme')) {
      body.classList.remove('light-theme');
      body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
    } else {
      body.classList.remove('dark-theme');
      body.classList.add('light-theme');
      localStorage.setItem('theme', 'light');
    }
  });

  // --- Mobile Navigation Toggle ---
  const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  mobileNavToggle.addEventListener('click', () => {
    navMenu.classList.toggle('open');
    const icon = mobileNavToggle.querySelector('i');
    if (navMenu.classList.contains('open')) {
      icon.setAttribute('data-lucide', 'x');
    } else {
      icon.setAttribute('data-lucide', 'menu');
    }
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  });

  // Close menu when clicking nav links
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      const icon = mobileNavToggle.querySelector('i');
      icon.setAttribute('data-lucide', 'menu');
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    });
  });

  // --- Timeline Filter Logic ---
  const filterButtons = document.querySelectorAll('.filter-btn');
  const timelineItems = document.querySelectorAll('.timeline-item');

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      // Update active button state
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      const filterValue = button.getAttribute('data-filter');

      timelineItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');

        if (filterValue === 'all' || itemCategory === filterValue) {
          // Show item
          item.classList.remove('hidden');
          // Trigger browser reflow for clean fade-in transition
          void item.offsetWidth;
          item.classList.remove('fade-out');
        } else {
          // Fade out first, then hide
          item.classList.add('fade-out');
          
          // Wait for transition to end before adding hidden display
          const onTransitionEnd = (e) => {
            if (e.propertyName === 'opacity' && item.classList.contains('fade-out')) {
              item.classList.add('hidden');
              item.removeEventListener('transitionend', onTransitionEnd);
            }
          };
          item.addEventListener('transitionend', onTransitionEnd);
          
          // Safety timeout in case transitionend does not fire
          setTimeout(() => {
            if (item.classList.contains('fade-out')) {
              item.classList.add('hidden');
            }
          }, 400);
        }
      });
    });
  });

  // --- Scroll Active Navigation Highlighting ---
  const sections = document.querySelectorAll('section');
  
  const scrollActive = () => {
    const scrollY = window.pageYOffset;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 100;
      const sectionId = current.getAttribute('id');
      const navLink = document.querySelector(`.nav-menu a[href*=${sectionId}]`);

      if (navLink) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLinks.forEach(link => link.classList.remove('active'));
          navLink.classList.add('active');
        }
      }
    });
  };

  window.addEventListener('scroll', scrollActive);

  // --- Contact Form Validation & Submission ---
  const contactForm = document.getElementById('contact-form');
  const formSuccessAlert = document.getElementById('form-success');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');

    // Reset errors
    const formGroups = document.querySelectorAll('.form-group');
    formGroups.forEach(group => group.classList.remove('has-error'));

    // Validate Name
    if (nameInput.value.trim() === '') {
      nameInput.closest('.form-group').classList.add('has-error');
      isValid = false;
    }

    // Validate Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value.trim())) {
      emailInput.closest('.form-group').classList.add('has-error');
      isValid = false;
    }

    // Validate Message
    if (messageInput.value.trim() === '') {
      messageInput.closest('.form-group').classList.add('has-error');
      isValid = false;
    }

    if (isValid) {
      // Animate submit button
      const submitBtn = contactForm.querySelector('.btn-submit');
      const submitText = submitBtn.querySelector('span');
      const submitIcon = submitBtn.querySelector('i');
      
      submitBtn.disabled = true;
      submitText.textContent = 'Sending...';
      submitIcon.setAttribute('data-lucide', 'loader');
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }

      // If running from local file system (CORS block on file://), use standard form submission fallback
      if (window.location.protocol === 'file:') {
        contactForm.submit();
        return;
      }

      fetch("https://formsubmit.co/ajax/apananya23@gmail.com", {
        method: "POST",
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          message: messageInput.value.trim()
        })
      })
      .then(response => {
        if (response.ok) {
          return response.json();
        } else {
          throw new Error("Failed to send message.");
        }
      })
      .then(data => {
        contactForm.style.opacity = '0';
        setTimeout(() => {
          contactForm.style.display = 'none';
          formSuccessAlert.style.display = 'flex';
          formSuccessAlert.style.opacity = '0';
          void formSuccessAlert.offsetWidth;
          formSuccessAlert.style.transition = 'opacity 0.4s ease';
          formSuccessAlert.style.opacity = '1';
        }, 300);
      })
      .catch(error => {
        console.warn("AJAX submit failed, falling back to standard form submission:", error);
        contactForm.submit();
      });
    }
  });
});
