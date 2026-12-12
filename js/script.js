// ===== MENU MOBILE =====
let menuIcon = document.querySelector('#menu-icon');
let navbar = document.querySelector('.navegador');

if (menuIcon) {
    menuIcon.addEventListener('click', () => {
        navbar.classList.toggle('active');
        menuIcon.classList.toggle('fa-times');
    });
}

// ===== FECHAR MENU AO CLICAR NUM LINK =====
const navLinks = document.querySelectorAll('.navegador a');

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (navbar) {
            navbar.classList.remove('active');
            if (menuIcon) {
                menuIcon.classList.remove('fa-times');
            }
        }
    });
});

// ===== DESTACAR LINK ATIVO AO SCROLL =====
const sections = document.querySelectorAll('section[id]');
const navLinksAll = document.querySelectorAll('.navegador a');

window.addEventListener('scroll', () => {
    const top = window.scrollY + 120;

    sections.forEach(sec => {
        const offset = sec.offsetTop;
        const height = sec.offsetHeight;
        const id = sec.getAttribute('id');

        if (top >= offset && top < offset + height) {
            navLinksAll.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === '#' + id) {
                    link.classList.add('active');
                }
            });
        }
    });
});

// ===== FECHAR MENU AO REDIMENSIONAR =====
window.addEventListener('resize', () => {
    if (window.innerWidth > 995) {
        if (navbar) {
            navbar.classList.remove('active');
        }
        if (menuIcon) {
            menuIcon.classList.remove('fa-times');
        }
    }
});

// ===== REVEAL ANIMATION =====
const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            revealObserver.unobserve(entry.target);
        }
    });
}, { 
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
});

revealEls.forEach(el => revealObserver.observe(el));

// ===== SCROLL SUAVE PARA ÂNCORAS =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href');
        if (targetId !== '#') {
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// ===== CONTROLO DO TEMA (CLARO/ESCURO) =====
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme');
    const icon = document.getElementById('icon');
    
    if (savedTheme === 'light') {
        document.body.classList.add('tema-branco');
        if (icon) {
            icon.src = 'img/geral/moon.svg';
        }
    } else {
        if (icon) {
            icon.src = 'img/geral/summer.svg';
        }
    }
});

// Salvar preferência de tema
const themeIcon = document.getElementById('icon');
if (themeIcon) {
    themeIcon.addEventListener('click', function() {
        const isLight = document.body.classList.contains('tema-branco');
        localStorage.setItem('theme', isLight ? 'dark' : 'light');
    });
}

// ===== EFEITO NOS BOTÕES DE CONTACTO =====
document.querySelectorAll('.whatsapp-btn, .email-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = 'scale(1)';
        }, 150);
    });
});

// ===== CARROSSEIS HORIZONTAIS (TRABALHOS / VÍDEOS) =====
document.querySelectorAll('[data-carrossel]').forEach(carrossel => {
    const trilho = carrossel.querySelector('.carrossel-trilho');
    const btnAnterior = carrossel.querySelector('.carrossel-btn.anterior');
    const btnSeguinte = carrossel.querySelector('.carrossel-btn.seguinte');

    if (!trilho) return;

    const passo = () => {
        const item = trilho.firstElementChild;
        if (!item) return trilho.clientWidth;
        const gap = parseFloat(getComputedStyle(trilho).columnGap) || 0;
        return item.getBoundingClientRect().width + gap;
    };

    const mover = direcao => trilho.scrollBy({ left: direcao * passo(), behavior: 'smooth' });

    if (btnAnterior) btnAnterior.addEventListener('click', () => mover(-1));
    if (btnSeguinte) btnSeguinte.addEventListener('click', () => mover(1));

    // ---- arrastar com o rato ----
    let aArrastar = false;
    let startX = 0;
    let startScroll = 0;
    let arrastou = false;

    trilho.addEventListener('pointerdown', e => {
        if (e.pointerType === 'touch' || e.target.closest('video')) return;
        aArrastar = true;
        arrastou = false;
        startX = e.clientX;
        startScroll = trilho.scrollLeft;
        trilho.classList.add('arrastando');
        e.preventDefault();
    });

    trilho.addEventListener('pointermove', e => {
        if (!aArrastar) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 5) arrastou = true;
        trilho.scrollLeft = startScroll - dx;
    });

    const soltar = () => {
        if (!aArrastar) return;
        aArrastar = false;
        trilho.classList.remove('arrastando');
    };

    trilho.addEventListener('pointerup', soltar);
    trilho.addEventListener('pointercancel', soltar);
    trilho.addEventListener('pointerleave', soltar);

    // não deixa um arrasto virar clique acidental
    trilho.addEventListener('click', e => {
        if (arrastou) {
            e.preventDefault();
            e.stopPropagation();
            arrastou = false;
        }
    }, true);

    // ---- setas do teclado ----
    trilho.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            mover(1);
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            mover(-1);
        }
    });
});

// ===== DESTACAR O ITEM CENTRAL DE CADA CARROSSEL =====
const actualizarCentro = trilho => {
    const itens = trilho.querySelectorAll(':scope > figure');
    if (!itens.length) return;

    const caixa = trilho.getBoundingClientRect();
    const meio = caixa.left + caixa.width / 2;
    let centro = itens[0];
    let menorDistancia = Infinity;

    itens.forEach(item => {
        const recta = item.getBoundingClientRect();
        const distancia = Math.abs((recta.left + recta.width / 2) - meio);
        if (distancia < menorDistancia) {
            menorDistancia = distancia;
            centro = item;
        }
    });

    itens.forEach(item => item.classList.toggle('centro', item === centro));
};

document.querySelectorAll('[data-carrossel] .carrossel-trilho').forEach(trilho => {
    let pedido = null;
    let assentar = null;

    const actualizar = () => {
        // leitura imediata: não depende do requestAnimationFrame
        actualizarCentro(trilho);

        if (pedido) return;
        pedido = requestAnimationFrame(() => {
            actualizarCentro(trilho);
            pedido = null;
        });
    };

    // o scroll-snap pode ajustar a posição depois do scroll — garante uma última leitura
    const agendar = () => {
        window.clearTimeout(assentar);
        assentar = window.setTimeout(() => actualizarCentro(trilho), 150);
    };

    trilho.addEventListener('scroll', () => {
        actualizar();
        agendar();
    }, { passive: true });

    window.addEventListener('resize', actualizar);
    window.addEventListener('load', actualizar);
    actualizar();
});

// ===== LIGHTBOX: AMPLIAR IMAGENS E VÍDEOS =====
const lightbox = document.getElementById('lightbox');

if (lightbox) {
    const imgLb = lightbox.querySelector('.lightbox-imagem');
    const videoLb = lightbox.querySelector('.lightbox-video');
    const btnPlay = lightbox.querySelector('.lightbox-play');
    const btnFechar = lightbox.querySelector('.lightbox-fechar');
    const fundo = lightbox.querySelector('.lightbox-fundo');
    const tituloLb = lightbox.querySelector('.lightbox-info h3');
    const categoriaLb = lightbox.querySelector('.lightbox-info p');
    let itemAnterior = null;
    let aberto = false;

    const pararVideo = () => {
        videoLb.pause();
        videoLb.removeAttribute('src');
        videoLb.load();
    };

    const fecharLightbox = () => {
        if (!aberto) return;
        aberto = false;
        lightbox.classList.remove('aberto');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        btnPlay.classList.add('escondido');

        window.setTimeout(() => {
            if (lightbox.classList.contains('aberto')) return;
            pararVideo();
            imgLb.removeAttribute('src');
            imgLb.alt = '';
        }, 350);

        if (itemAnterior) itemAnterior.focus();
    };

    const abrirLightbox = item => {
        const video = item.querySelector('video');
        const imagem = item.querySelector('img');
        const titulo = item.querySelector('h3');
        const categoria = item.querySelector('p');

        if ((!video && !imagem) || !titulo) return;

        tituloLb.textContent = titulo.textContent;
        categoriaLb.textContent = categoria ? categoria.textContent : '';
        itemAnterior = item;

        if (video) {
            imgLb.hidden = true;
            videoLb.hidden = false;
            videoLb.src = video.getAttribute('src');
            btnPlay.classList.remove('escondido');
        } else {
            videoLb.hidden = true;
            pararVideo();
            imgLb.hidden = false;
            imgLb.src = imagem.getAttribute('src');
            imgLb.alt = imagem.getAttribute('alt') || '';
            btnPlay.classList.add('escondido');
        }

        aberto = true;
        lightbox.classList.add('aberto');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        btnFechar.focus();
    };

    document.querySelectorAll('.trabalho-cartao, .video-cartao').forEach(item => {
        item.addEventListener('click', () => abrirLightbox(item));
        item.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                abrirLightbox(item);
            }
        });
    });

    btnFechar.addEventListener('click', fecharLightbox);
    fundo.addEventListener('click', fecharLightbox);

    btnPlay.addEventListener('click', e => {
        e.stopPropagation();
        videoLb.play().catch(() => {});
    });

    videoLb.addEventListener('play', () => btnPlay.classList.add('escondido'));

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') fecharLightbox();
    });
}

console.log('🚀 Portfolio Mr Tendinho carregado com sucesso!');
console.log('📅 ' + new Date().getFullYear());