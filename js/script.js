let menuIcon = document.querySelector('#menu-icon');
let navbar = document.querySelector('.navegador');

menuIcon.addEventListener('click', () => {

    navbar.classList.toggle('active');

});

const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.navegador a');

navLinks.forEach(link => {

    link.addEventListener('click', () => {

        navbar.classList.remove('active');

    });

});

window.addEventListener('scroll', () => {

    const top = window.scrollY + 150;

    sections.forEach(sec => {

        const offset = sec.offsetTop;
        const height = sec.offsetHeight;
        const id = sec.getAttribute('id');

        if (top >= offset && top < offset + height) {

            navLinks.forEach(link => {

                link.classList.toggle('active', link.getAttribute('href') === '#' + id);

            });

        }

    });

});

window.addEventListener('resize', () => {

    if (window.innerWidth > 995) {

        navbar.classList.remove('active');

    }

});

const revealEls = document.querySelectorAll('.reveal');

const observer = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add('active');
            observer.unobserve(entry.target);

        }

    });

}, { threshold: 0.15 });

revealEls.forEach(el => observer.observe(el));