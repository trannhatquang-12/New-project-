document.addEventListener('DOMContentLoaded', () => {
    // 1. Sticky Navbar
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    const mobileLinks = mobileNav.querySelectorAll('a');

    let isMenuOpen = false;

    function toggleMenu() {
        isMenuOpen = !isMenuOpen;
        if (isMenuOpen) {
            mobileNav.classList.add('open');
            mobileMenuBtn.innerHTML = '<i class="ri-close-line"></i>';
        } else {
            mobileNav.classList.remove('open');
            mobileMenuBtn.innerHTML = '<i class="ri-menu-line"></i>';
        }
    }

    mobileMenuBtn.addEventListener('click', toggleMenu);

    // Close menu when clicking a link
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (isMenuOpen) toggleMenu();
        });
    });

    // 3. Active Link Switching based on Scroll Position
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        let current = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - 150)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });
    });

    // 4. Contact Form Submission (Mock)
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;

            btn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Đang gửi...';
            btn.disabled = true;

            setTimeout(() => {
                btn.innerHTML = '<i class="ri-check-line"></i> Đã gửi thành công';
                btn.classList.replace('btn-primary', 'btn-secondary');
                contactForm.reset();

                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.classList.replace('btn-secondary', 'btn-primary');
                    btn.disabled = false;
                }, 3000);
            }, 1500);
        });
    }

    // 5. Login Modal Logic
    const loginModal = document.getElementById('loginModal');
    const openLoginBtn = document.getElementById('openLoginModalBtn');
    const mobileLoginBtn = document.getElementById('mobileLoginBtn');
    const closeLoginBtn = document.getElementById('closeLoginModalBtn');
    const loginForm = document.getElementById('loginForm');

    function openLogin(e) {
        if(e) e.preventDefault();
        loginModal.classList.add('active');
        if(isMenuOpen) toggleMenu();
    }

    function closeLogin(e) {
        if(e) e.preventDefault();
        loginModal.classList.remove('active');
    }

    if(openLoginBtn) openLoginBtn.addEventListener('click', openLogin);
    if(mobileLoginBtn) mobileLoginBtn.addEventListener('click', openLogin);
    if(closeLoginBtn) closeLoginBtn.addEventListener('click', closeLogin);

    // Close on overlay click
    if(loginModal) {
        loginModal.addEventListener('click', (e) => {
            if(e.target === loginModal) {
                closeLogin();
            }
        });
    }

    // Handle Login Submit
    if(loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = loginForm.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            
            btn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Đang xác thực...';
            btn.disabled = true;

            // Simulate API Call
            setTimeout(() => {
                btn.innerHTML = '<i class="ri-check-line"></i> Đăng nhập thành công';
                btn.classList.replace('btn-primary', 'btn-secondary');
                
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 800);
            }, 1500);
        });
    }
});
