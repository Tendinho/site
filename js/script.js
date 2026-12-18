// ===== MENU (mobile e nav recolhida) =====
const menuIcon = document.querySelector('#menu-icon');
const navbar = document.querySelector('.navegador');
const iconeMenu = menuIcon ? menuIcon.querySelector('i') : null;

const alternarMenu = abrir => {
    if (!navbar || !menuIcon) return;

    const activo = typeof abrir === 'boolean'
        ? abrir
        : !navbar.classList.contains('active');

    navbar.classList.toggle('active', activo);
    menuIcon.setAttribute('aria-expanded', String(activo));

    if (iconeMenu) {
        iconeMenu.classList.toggle('fa-times', activo);
        iconeMenu.classList.toggle('fa-bars', !activo);
    }
};

if (menuIcon) {
    menuIcon.addEventListener('click', () => alternarMenu());
}

// fechar ao clicar fora do menu
document.addEventListener('click', e => {
    if (!navbar || !navbar.classList.contains('active')) return;
    if (navbar.contains(e.target)) return;
    if (menuIcon && menuIcon.contains(e.target)) return;
    alternarMenu(false);
});

// fechar com a tecla Escape
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') alternarMenu(false);
});

// ===== FECHAR MENU AO CLICAR NUM LINK =====
const navLinks = document.querySelectorAll('.navegador a');

navLinks.forEach(link => {
    link.addEventListener('click', () => alternarMenu(false));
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
    // só fecha se a largura voltar a comportar os links em linha
    if (window.innerWidth > 995 && document.querySelector('.header').classList.contains('nav-recolhida')) {
        return;
    }
    if (window.innerWidth > 995) {
        alternarMenu(false);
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

// ===== CONTROLO DO TEMA (CLARO/ESCURO) COM ONDA QUE ESPALHA =====
const iconTema = document.getElementById('icon');

const aplicarTema = claro => {
    document.body.classList.toggle('tema-branco', claro);
    if (iconTema) {
        iconTema.src = claro ? 'img/geral/moon.svg' : 'img/geral/summer.svg';
        iconTema.alt = claro ? 'Mudar para o tema escuro' : 'Mudar para o tema claro';
    }
    try {
        localStorage.setItem('theme', claro ? 'light' : 'dark');
    } catch (erro) { /* armazenamento indisponível */ }
};

// aplica a preferência guardada o mais cedo possível (evita "flash" do tema errado)
(() => {
    let salvo = null;
    try { salvo = localStorage.getItem('theme'); } catch (erro) { /* sem armazenamento */ }
    const claro = salvo === 'light';
    document.body.classList.toggle('tema-branco', claro);
    if (iconTema) iconTema.src = claro ? 'img/geral/moon.svg' : 'img/geral/summer.svg';
})();

const espalharTema = (x, y) => {
    const alvoClaro = !document.body.classList.contains('tema-branco');
    const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduzirMovimento) {
        aplicarTema(alvoClaro);
        return;
    }

    const onda = document.createElement('div');
    onda.className = 'tema-onda';
    onda.style.setProperty('--x', x + 'px');
    onda.style.setProperty('--y', y + 'px');
    onda.style.background = alvoClaro ? 'var(--cor-clara)' : 'var(--cor-escura)';
    document.body.appendChild(onda);

    requestAnimationFrame(() => onda.classList.add('a-expandir'));

    let concluido = false;
    const concluir = () => {
        if (concluido) return;
        concluido = true;
        aplicarTema(alvoClaro);
        onda.remove();
    };

    onda.addEventListener('animationend', concluir);
    window.setTimeout(concluir, 1000); // rede de segurança
};

if (iconTema) {
    iconTema.addEventListener('click', () => {
        const r = iconTema.getBoundingClientRect();
        espalharTema(r.left + r.width / 2, r.top + r.height / 2);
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

// =====================================================================
// EFEITOS VISUAIS
// =====================================================================

// ===== 1. NAV QUE SE RECOLHE AO DESCER =====
(() => {
    const header = document.querySelector('.header');
    if (!header) return;

    let estavaRecolhida = null;

    const actualizar = () => {
        const recolhida = window.scrollY > 160;
        if (recolhida === estavaRecolhida) return;
        estavaRecolhida = recolhida;
        header.classList.toggle('nav-recolhida', recolhida);

        // ao voltar ao topo os links voltam a ficar em linha
        if (!recolhida) alternarMenu(false);
    };

    window.addEventListener('scroll', actualizar, { passive: true });
    actualizar();
})();

// ===== 2. CARTÕES DE SERVIÇOS: NÚMERO QUE GIRA + TEXTOS ENCRIPTADOS =====
(() => {
    const contentor = document.querySelector('.servicos-container');
    const caixas = Array.from(document.querySelectorAll('.servicos-caixa'));
    if (!contentor || !caixas.length) return;

    const SET = '#@$%&*+=<>?/\\|[]{}0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const registos = new Map();

    const guardarTextos = caixa => {
        if (registos.has(caixa)) return registos.get(caixa);

        const nos = [];
        const filtro = {
            acceptNode: nó => (nó.parentElement && nó.parentElement.closest('.servico-numero'))
                ? NodeFilter.FILTER_REJECT
                : NodeFilter.FILTER_ACCEPT
        };
        const caminhador = document.createTreeWalker(caixa, NodeFilter.SHOW_TEXT, filtro);
        let nó;

        while ((nó = caminhador.nextNode())) {
            if (nó.nodeValue.trim()) nos.push({ nó, original: nó.nodeValue });
        }

        registos.set(caixa, nos);
        return nos;
    };

    const pararCifra = caixa => {
        if (caixa._intervalo) { clearInterval(caixa._intervalo); caixa._intervalo = null; }
        if (caixa._raf) { cancelAnimationFrame(caixa._raf); caixa._raf = null; }
    };

    const caracterAleatorio = () => SET[(Math.random() * SET.length) | 0];

    const cifrar = caixa => {
        const nos = guardarTextos(caixa);
        pararCifra(caixa);
        if (!nos.length) return;

        const desenhar = () => {
            nos.forEach(({ nó, original }) => {
                let s = '';
                for (let i = 0; i < original.length; i++) {
                    const c = original[i];
                    s += (c === ' ' || c === '\n' || c === '\t') ? c : caracterAleatorio();
                }
                nó.nodeValue = s;
            });
        };

        desenhar();
        caixa._intervalo = setInterval(desenhar, 110);
    };

    const descifrar = caixa => {
        const nos = registos.get(caixa);
        pararCifra(caixa);
        if (!nos || !nos.length) return;

        const inicio = performance.now();
        const duracao = 500;

        const passo = agora => {
            const t = Math.min(1, (agora - inicio) / duracao);
            nos.forEach(({ nó, original }) => {
                const revelados = Math.floor(original.length * t);
                let s = '';
                for (let i = 0; i < original.length; i++) {
                    const c = original[i];
                    s += (i < revelados || c === ' ' || c === '\n' || c === '\t') ? c : caracterAleatorio();
                }
                nó.nodeValue = s;
            });
            caixa._raf = t < 1 ? requestAnimationFrame(passo) : null;
        };

        caixa._raf = requestAnimationFrame(passo);
    };

    const activar = alvo => {
        contentor.classList.add('encriptando');
        caixas.forEach(caixa => {
            const focado = caixa === alvo;
            caixa.classList.toggle('enfocado', focado);
            if (focado) descifrar(caixa);
            else cifrar(caixa);
        });
    };

    const desactivar = () => {
        contentor.classList.remove('encriptando');
        caixas.forEach(caixa => {
            caixa.classList.remove('enfocado');
            descifrar(caixa);
        });
    };

    caixas.forEach(caixa => {
        guardarTextos(caixa);
        caixa.addEventListener('pointerenter', () => activar(caixa));
        caixa.addEventListener('focusin', () => activar(caixa));
    });

    contentor.addEventListener('pointerleave', desactivar);
    contentor.addEventListener('focusout', e => {
        if (!contentor.contains(e.relatedTarget)) desactivar();
    });
})();

// ===== 3. PILHA DE NOTIFICAÇÕES =====
(() => {
    const pilha = document.getElementById('notificacoes');
    if (!pilha) return;

    const botaoFechar = document.getElementById('pilha-fechar');
    let vista = false;
    try { vista = sessionStorage.getItem('notificacoes-vistas') === '1'; } catch (erro) { /* sem armazenamento */ }

    const esconder = () => {
        pilha.classList.add('oculta');
        pilha.setAttribute('aria-hidden', 'true');
        try { sessionStorage.setItem('notificacoes-vistas', '1'); } catch (erro) { /* sem armazenamento */ }
    };

    if (vista) {
        pilha.classList.add('oculta');
        pilha.setAttribute('aria-hidden', 'true');
    } else {
        window.setTimeout(esconder, 18000);
    }

    if (botaoFechar) botaoFechar.addEventListener('click', esconder);
})();

// ===== 4. CARREGAMENTO DO BOTÃO DO CURRÍCULO =====
(() => {
    const botao = document.querySelector('.btn-cv');
    if (!botao) return;

    const texto = botao.querySelector('.btn-texto');
    const barra = botao.querySelector('.btn-progresso-barra');
    const textoOriginal = texto ? texto.textContent : '';

    botao.addEventListener('click', async e => {
        e.preventDefault();
        if (botao.classList.contains('a-carregar')) return;

        const destino = botao.getAttribute('href');
        botao.classList.add('a-carregar');
        botao.setAttribute('aria-busy', 'true');
        if (texto) texto.textContent = 'A preparar…';
        if (barra) barra.style.width = '12%';

        // abre já a janela (de forma síncrona) para não ser bloqueada pelos navegadores
        const janela = window.open('about:blank', '_blank');
        if (janela) { try { janela.opener = null; } catch (erro) { /* sem acesso */ } }

        try {
            const resposta = await fetch(destino, { cache: 'no-store' });
            if (!resposta.ok) throw new Error('Falha ao descarregar');

            if (barra) barra.style.width = '70%';
            const blob = await resposta.blob();
            if (barra) barra.style.width = '100%';

            const url = URL.createObjectURL(blob);
            if (janela) janela.location.href = url;
            else window.open(url, '_blank');
            window.setTimeout(() => URL.revokeObjectURL(url), 60000);
        } catch (erro) {
            if (janela) janela.location.href = destino;
            else window.open(destino, '_blank');
        } finally {
            window.setTimeout(() => {
                botao.classList.remove('a-carregar');
                botao.removeAttribute('aria-busy');
                if (texto) texto.textContent = textoOriginal;
                if (barra) barra.style.width = '0%';
            }, 600);
        }
    });
})();

// ===== 5. CORAÇÕES DE LÍQUIDO NOS TRABALHOS =====
(() => {
    const CORACAO = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
    const ONDA = 'M-6,8 q4.5,-4.5 9,0 t9,0 t9,0 t9,0 v32 h-45 z';

    document.querySelectorAll('.trabalho-cartao').forEach((cartao, indice) => {
        const figcaption = cartao.querySelector('figcaption');
        if (!figcaption) return;

        const titulo = (cartao.querySelector('h3') || {}).textContent || 'trabalho';
        const id = 'curtida:' + titulo.trim().toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');

        const ler = () => {
            try { return parseInt(localStorage.getItem(id) || '0', 10) || 0; }
            catch (erro) { return 0; }
        };
        const guardar = n => {
            try { localStorage.setItem(id, String(n)); } catch (erro) { /* sem armazenamento */ }
        };

        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'coracao';
        botao.setAttribute('aria-pressed', 'false');
        botao.setAttribute('aria-label', 'Reagir com um coração ao trabalho ' + titulo.trim());
        botao.innerHTML =
            '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
            '<defs><clipPath id="liquido-' + indice + '" clipPathUnits="userSpaceOnUse">' +
            '<path class="onda" d="' + ONDA + '"></path>' +
            '</clipPath></defs>' +
            '<path class="coracao-contorno" d="' + CORACAO + '"></path>' +
            '<g clip-path="url(#liquido-' + indice + ')">' +
            '<path class="coracao-cheio" d="' + CORACAO + '"></path>' +
            '</g>' +
            '</svg>' +
            '<span class="coracao-contagem">0</span>';

        const contagem = botao.querySelector('.coracao-contagem');
        let activo = false;

        const sincronizar = () => {
            const total = ler();
            contagem.textContent = total;
            botao.classList.toggle('ativo', activo);
            botao.setAttribute('aria-pressed', String(activo));
        };

        // estado guardado
        try { activo = localStorage.getItem(id + ':activo') === '1'; } catch (erro) { /* sem armazenamento */ }
        sincronizar();

        const salpicar = () => {
            const cores = ['#ff3b6b', '#ff7a9c', '#ffb3c6'];
            for (let i = 0; i < 7; i++) {
                const gota = document.createElement('span');
                gota.className = 'gota';
                const angulo = (-150 + Math.random() * 120) * Math.PI / 180;
                const distancia = 24 + Math.random() * 24;
                gota.style.setProperty('--dx', (Math.cos(angulo) * distancia).toFixed(1) + 'px');
                gota.style.setProperty('--dy', (Math.sin(angulo) * distancia + 30).toFixed(1) + 'px');
                gota.style.background = cores[i % cores.length];
                gota.style.animationDelay = (Math.random() * 0.09).toFixed(3) + 's';
                botao.appendChild(gota);
                gota.addEventListener('animationend', () => gota.remove());
            }
        };

        const pulsar = () => {
            botao.classList.remove('pulsar');
            void botao.offsetWidth; // reinicia a animação
            botao.classList.add('pulsar');
        };

        botao.addEventListener('animationend', e => {
            if (e.animationName === 'bater-coracao') botao.classList.remove('pulsar');
        });

        botao.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();

            activo = !activo;
            const total = Math.max(0, ler() + (activo ? 1 : -1));
            guardar(total);
            try { localStorage.setItem(id + ':activo', activo ? '1' : '0'); } catch (erro) { /* sem armazenamento */ }
            sincronizar();

            if (activo) { pulsar(); salpicar(); }
        });

        // o Enter/Espaço no botão não deve abrir o lightbox do cartão
        botao.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
        });

        const wrapper = document.createElement('div');
        wrapper.className = 'reacao';
        wrapper.appendChild(botao);
        figcaption.appendChild(wrapper);
    });
})();

// ===== 6. BRILHO ORGÂNICO QUE SEGUE O CURSOR =====
(() => {
    const alvos = document.querySelectorAll(
        '.servicos-caixa, .trabalho-cartao, .video-cartao, .habilidades .container .bar'
    );

    alvos.forEach(alvo => {
        alvo.addEventListener('pointermove', e => {
            const r = alvo.getBoundingClientRect();
            alvo.style.setProperty('--gx', (e.clientX - r.left).toFixed(1) + 'px');
            alvo.style.setProperty('--gy', (e.clientY - r.top).toFixed(1) + 'px');
        });
    });
})();

console.log('🚀 Portfolio Mr Tendinho carregado com sucesso!');
console.log('📅 ' + new Date().getFullYear());