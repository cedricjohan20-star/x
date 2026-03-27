/**
 * JC - Core Script
 * Gestion des étoiles, du curseur, de la parallaxe et de la navigation
 */



const scrollBar = document.getElementById('scrollBar');
const navLinks = document.querySelectorAll('.nav-item');
const navToggle = document.querySelector('.nav-toggle');
const themeToggle = document.getElementById('themeToggle');
const gameModeToggle = document.getElementById('gameModeToggle');
const chatInput = document.getElementById('chatInput');
const sendChat = document.getElementById('sendChat');
const chatbotMessages = document.querySelector('.chatbot-messages');
const downloadPdf = document.getElementById('downloadPdf');
const chatbotWidget = document.getElementById('chatbotWidget');
const chatbotFab = document.getElementById('chatbotFab');
const chatbotClose = document.getElementById('chatbotClose');
const html = document.documentElement;

// --- SLIDER VARIABLES ---
let currentSlide = 0;
const slides = document.querySelectorAll('.slide');
const slider = document.querySelector('.slider');
const sliderContainer = document.querySelector('.slider-container');
const sliderPrev = document.querySelector('.slider-prev');
const sliderNext = document.querySelector('.slider-next');
const sliderDotsContainer = document.querySelector('.slider-dots');

// --- CURSEUR ANIMÉ (OPTIMISÉ) ---
const cursorOutline = document.querySelector('.cursor-outline');
let mouseX = 0, mouseY = 0;
let ticking = false;

function updateCursorPosition() {
    if (cursorOutline) {
        cursorOutline.style.left = (mouseX - 15) + 'px';
        cursorOutline.style.top = (mouseY - 15) + 'px';
    }
    ticking = false;
}

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    if (!ticking) {
        requestAnimationFrame(updateCursorPosition);
        ticking = true;
    }
});

// Active curseur sur les éléments interactifs
document.addEventListener('mouseenter', () => {
    if (cursorOutline) cursorOutline.classList.add('active');
});

['button', 'a', '.service-card', '.project-card'].forEach(selector => {
    document.addEventListener('mouseenter', (e) => {
        if (e.target.matches(selector) || e.target.closest(selector)) {
            if (cursorOutline) cursorOutline.classList.add('glow');
        }
    }, true);
    
    document.addEventListener('mouseleave', (e) => {
        if (e.target.matches(selector) || e.target.closest(selector)) {
            if (cursorOutline) cursorOutline.classList.remove('glow');
        }
    }, true);
});

// --- SLIDER FUNCTIONS ---
function initSlider() {
    if (!sliderDotsContainer || slides.length === 0) return;
    
    // Créer les points de navigation
    slides.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.className = `slider-dot ${index === 0 ? 'active' : ''}`;
        dot.addEventListener('click', () => goToSlide(index));
        sliderDotsContainer.appendChild(dot);
    });
    
    // Event listeners pour les boutons
    if (sliderPrev) sliderPrev.addEventListener('click', prevSlide);
    if (sliderNext) sliderNext.addEventListener('click', nextSlide);
    
    // Auto-scroll du slider toutes les 5 secondes
    setInterval(() => {
        nextSlide();
    }, 5000);
}

function updateSlider() {
    if (!slider) return;
    slider.style.transform = `translateX(-${currentSlide * 100}%)`;
    
    // Mettre à jour les points
    document.querySelectorAll('.slider-dot').forEach((dot, index) => {
        dot.classList.toggle('active', index === currentSlide);
    });
}

function nextSlide() {
    currentSlide = (currentSlide + 1) % slides.length;
    updateSlider();
}

function prevSlide() {
    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
    updateSlider();
}

function goToSlide(index) {
    currentSlide = index;
    updateSlider();
}

// --- 1. SYSTÈME DE NAVIGATION (CHANGEMENT DE SECTION) ---
function showSection(id) {
    const sections = document.querySelectorAll('section, header');
    sections.forEach(s => {
        s.classList.remove('active');
        s.style.display = 'none';
    });
    
    const target = document.querySelector(id);
    if (target) {
        target.style.display = 'flex';
        target.classList.add('active');

        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === id);
        });

        history.replaceState(null, '', id);

        // met à jour la barre de progression de scroll interne + parallax
        if (scrollBar) {
            updateScrollProgress(target);
            updateSectionParallax(target);
            target.addEventListener('scroll', () => {
                updateScrollProgress(target);
                updateSectionParallax(target);
            });
        }

        if (id === '#about' || id === '#competence') {
            const bars = target.querySelectorAll('.bar-fill');
            bars.forEach(bar => {
                const width = bar.getAttribute('data-width') || '90%';
                bar.style.transform = 'scaleX(1)';
                bar.style.width = width;
            });
        }
    }
}

function setupSkillAnimation() {
    const skills = document.querySelectorAll('.bar-fill');
    if (!skills.length) return;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const bar = entry.target;
                const width = bar.dataset.width || '80%';
                bar.style.transform = 'scaleX(1)';
                bar.style.width = width;
                observer.unobserve(bar);
            }
        });
    }, { threshold: 0.4 });

    skills.forEach(bar => {
        bar.style.transform = 'scaleX(0)';
        observer.observe(bar);
    });
}

function setTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
    localStorage.setItem('theme', theme);
}

function initTheme() {
    const saved = localStorage.getItem('theme');
    if (saved) {
        setTheme(saved);
    } else {
        const hour = new Date().getHours();
        setTheme((hour >= 19 || hour < 6) ? 'dark' : 'light');
    }
}

function initGameMode() {
    let active = false;
    if (gameModeToggle) {
        gameModeToggle.addEventListener('click', () => {
            active = !active;
            gameModeToggle.textContent = active ? '🕹️ ON' : '🎮';
            if (active) {
                document.body.style.cursor = 'none';
                window.addEventListener('keydown', gameKeys);
            } else {
                document.body.style.cursor = '';
                window.removeEventListener('keydown', gameKeys);
            }
        });
    }

    function gameKeys(e) {
        const topSection = document.querySelector('.active');
        if (!topSection) return;
        const step = 60;
        if (e.key === 'ArrowDown') topSection.scrollBy({ top: step, behavior: 'smooth' });
        if (e.key === 'ArrowUp') topSection.scrollBy({ top: -step, behavior: 'smooth' });
    }
}

// --- CHATBOT SYSTEM (Support OpenAI + Fallback) ---
let chatbotContext = [];
const OPENAI_MODEL = 'gpt-3.5-turbo';

// Récupérer la clé API depuis localStorage
function getChatbotApiKey() {
    return localStorage.getItem('chatbot_openai_key') || null;
}

// Stocker la clé API
function setChatbotApiKey(key) {
    if (key && key.length > 20) {
        localStorage.setItem('chatbot_openai_key', key);
        return true;
    }
    return false;
}

// Appeler OpenAI API
async function callOpenAIAPI(messages) {
    const apiKey = getChatbotApiKey();
    if (!apiKey) return null;
    
    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: OPENAI_MODEL,
                messages: messages,
                temperature: 0.7,
                max_tokens: 500
            })
        });
        
        if (!response.ok) {
            console.error('OpenAI API Error:', response.statusText);
            return null;
        }
        
        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        console.error('Error calling OpenAI:', error);
        return null;
    }
}

// Système de réponses par défaut (fallback)
const chatbotResponses = {
    profile: {
        name: "JC",
        title: "Architecte Digital",
        email: "cedicjohan20@gmail.com",
        whatsapp: "+237 650 47 74 33",
        skills: ["HTML5", "CSS3", "JavaScript", "React", "Vue.js", "Next.js", "Python", "C++", "Node.js", "UX/UI Design", "SEO", "Web Performance"],
        services: ["Développement Web", "Design & UX", "Optimisation SEO", "Création de Sites", "Design d'Interfaces", "Optimisation de Performance"],
        experience: {
            "2019": "Développeur Web Junior",
            "2021": "Lead Front-End",
            "2023": "Architecte Digital"
        }
    },
    greeting: [
        "Salut! 👋 Je suis JC. Comment je peux t'aider?",
        "Bienvenue! 🎯 Je suis ici pour répondre à tes questions.",
        "Hey! 😊 C'est JC, qu'est-ce que tu aimeras savoir?"
    ]
};

async function getChatbotResponse(userInput, conversationHistory = []) {
    const input = userInput.toLowerCase().trim();
    
    // Préparer les messages pour OpenAI
    const messages = [
        {
            role: "system",
            content: `Tu es JC, un architecte digital talenteux. Ton profil:
- Email: cedicjohan20@gmail.com
- WhatsApp: +237 650 47 74 33
- Compétences: ${chatbotResponses.profile.skills.join(', ')}
- Services: ${chatbotResponses.profile.services.join(', ')}

Tu es amical, professionnel et tu aimes aider les gens avec leurs projets.
Réponds toujours en français et de manière naturelle. Sois court et percutant.`
        },
        ...conversationHistory.map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.text
        })),
        {
            role: "user",
            content: userInput
        }
    ];
    
    // Essayer OpenAI d'abord
    const apiKey = getChatbotApiKey();
    if (apiKey) {
        const aiResponse = await callOpenAIAPI(messages);
        if (aiResponse) return aiResponse;
    }
    
    // Fallback: réponses intelligentes améliorées
    return getSmartResponse(input);
}

function getSmartResponse(input) {
    // Questions sur les services
    if (input.match(/(service|tu fais|quoi|offre|faire|propose)/i)) {
        const services = chatbotResponses.profile.services.join('\n• ');
        return `🚀 Je propose les services suivants:\n• ${services}\n\nQuel projet as-tu en tête?`;
    }
    
    // Questions sur les compétences
    if (input.match(/(compétence|skill|technologie|tech|tu connais|tu sais|expertise|langage|framework)/i)) {
        const skills = chatbotResponses.profile.skills.join(', ');
        return `💻 Mes compétences: ${skills}\n\nTu cherches une technologie spécifique?`;
    }
    
    // Questions sur le contact
    if (input.match(/(contact|email|whatsapp|téléphone|comment te contacter|comment communiquer)/i)) {
        return `📞 Me contacter:\n📧 Email: ${chatbotResponses.profile.email}\n📱 WhatsApp: ${chatbotResponses.profile.whatsapp}\n\nJe réponds super vite!`;
    }
    
    // Questions sur l'expérience
    if (input.match(/(expérience|parcours|carrière|histoire|depuis quand|années|2019|2021|2023)/i)) {
        return `📍 Mon parcours:\n👨‍💻 2019: Développeur Web Junior\n🎯 2021: Lead Front-End\n🏆 2023: Architecte Digital\n\nQu'est-ce que tu aimerais savoir?`;
    }
    
    // Questions sur le portfolio/projets
    if (input.match(/(portfolio|projet|réalisation|création|work|case study|étude de cas)/i)) {
        return `🎨 Découvre mes projets dans la section 'Créations' du site!\n\nTu cherches quelque chose de spécifique?`;
    }
    
    // Questions sur les tarifs
    if (input.match(/(prix|coût|tarif|budget|devis|combien|gratuit|payant)/i)) {
        return `💰 Ma tarification est personnalisée selon:\n✓ Scope du projet\n✓ Complexité\n✓ Timeline\n\nParle-moi de ton projet pour un devis!`;
    }
    
    // Salutations
    if (input.match(/^(bonjour|salut|hi|hello|coucou|yo|ola|blabla)/i)) {
        return chatbotResponses.greeting[Math.floor(Math.random() * chatbotResponses.greeting.length)];
    }
    
    // Questions sur quoi faire
    if (input.match(/(besoin|aide|aide-moi|peux-tu|tu peux|pour quoi|comment|quoi|pourquoi)/i)) {
        return `🎯 Je peux t'aider avec:\n✓ Tes questions sur mes services\n✓ Mes compétences tech\n✓ Collaborer sur ton projet\n✓ Te donner des conseils\n\nDis-moi comment je peux t'aider!`;
    }
    
    // Questions positives
    if (input.match(/(merci|thanks|super|cool|bien|adoré|parfait|merci beaucoup)/i)) {
        return `😊 De rien! Des questions, ou tu es prêt pour un projet? 🚀`;
    }
    
    // Questions générales sur le monde
    if (input.match(/(javascript|python|react|node|web|code|développement|programming)/i)) {
        return `💡 Super sujet! J'ai beaucoup d'expérience avec ${input.match(/javascript|python|react|node|javascript|web/i)?.[0] || 'la programmation'}.\n\nTu as un projet là-dedans?`;
    }
    
    // Par défaut - réponse intelligente générale
    return `🤔 Bonne question! Peux-tu me donner plus de détails?\n\nOu tu peux visiter les sections du site pour:\n• Mes services\n• Mon expérience\n• Mes projets\n• Me contacter`;
}

function initChatbot() {
    if (!chatInput || !sendChat || !chatbotMessages) return;
    
    // Gestion de l'envoi au clic
    sendChat.addEventListener('click', sendChatMessage);
    
    // Gestion de l'envoi à l'Enter
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && chatInput.value.trim()) {
            sendChatMessage();
        }
    });
}

async function sendChatMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    // Afficher le message utilisateur
    const userMsg = document.createElement('div');
    userMsg.className = 'chat-message user';
    userMsg.textContent = text;
    chatbotMessages.appendChild(userMsg);
    chatInput.value = '';
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

    // Ajouter à l'historique
    chatbotContext.push({ sender: 'user', text: text });

    // Afficher le typing indicator
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'chat-message bot typing';
    typingIndicator.innerHTML = '<span></span><span></span><span></span>';
    chatbotMessages.appendChild(typingIndicator);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

    // Générer la réponse
    try {
        const response = await getChatbotResponse(text, chatbotContext);
        
        // Retirer le typing indicator
        if (typingIndicator.parentNode) {
            typingIndicator.remove();
        }
        
        // Ajouter la réponse à l'historique
        chatbotContext.push({ sender: 'bot', text: response });
        
        // Garder seulement les 10 derniers messages pour l'historique
        if (chatbotContext.length > 10) {
            chatbotContext = chatbotContext.slice(-10);
        }
        
        // Afficher la réponse du bot
        const botMsg = document.createElement('div');
        botMsg.className = 'chat-message bot';
        botMsg.textContent = response;
        botMsg.style.animation = 'messageAppear 0.4s ease-out';
        chatbotMessages.appendChild(botMsg);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    } catch (error) {
        console.error('Error getting chatbot response:', error);
        // Retirer le typing indicator en cas d'erreur
        if (typingIndicator.parentNode) {
            typingIndicator.remove();
        }
        
        // Afficher un message d'erreur
        const errorMsg = document.createElement('div');
        errorMsg.className = 'chat-message bot';
        errorMsg.textContent = '⚠️ Désolé, une erreur est survenue. Réessaye!';
        chatbotMessages.appendChild(errorMsg);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }
}

function initPdfDownload() {
    if (!downloadPdf) return;
    downloadPdf.addEventListener('click', (e) => {
        e.preventDefault();
        const content = `Cédric Johan - Portfolio\n\nProjet: ${Object.keys(projects).length} projets présentés.`;
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'portfolio-jtech.txt';
        a.click();
        URL.revokeObjectURL(url);
    });
}

// Écouteur de clics sur le menu
document.querySelectorAll('.nav-item, .btn-main').forEach(link => {
    link.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href && href.startsWith('#')) {
            e.preventDefault();
            showSection(href);
            closeNav();
        }
    });
});

function toggleNav() {
    const navToggle = document.querySelector('.nav-toggle');
    if (!navToggle) return;
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    document.documentElement.classList.toggle('nav-open');
}

function closeNav() {
    const navToggle = document.querySelector('.nav-toggle');
    if (!navToggle) return;
    navToggle.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('nav-open');
}

// Add event listener for nav toggle
if (navToggle) {
    navToggle.addEventListener('click', toggleNav);
    
    // Fermeture au clic extérieur
    document.addEventListener('click', (event) => {
        if (!document.documentElement.classList.contains('nav-open')) return;
        if (!event.target.closest('.glass-nav')) {
            closeNav();
        }
    });
}

function updateScrollProgress(activeSection) {
    if (!scrollBar || !activeSection) return;
    const scrollTop = activeSection.scrollTop;
    const scrollHeight = activeSection.scrollHeight - activeSection.clientHeight;
    const percentage = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    scrollBar.style.width = `${percentage}%`;
}

function updateSectionParallax(activeSection) {
    if (!activeSection) return;
    const parallaxLayer = activeSection.querySelector('.hero-content, .about-container, .bio-wrapper, .projects-grid');
    if (!parallaxLayer) return;
    const scrollTop = activeSection.scrollTop;
    parallaxLayer.style.transform = `translateY(${scrollTop * 0.06}px)`;
}

// --- 3. CURSEUR ET PARALLAXE ---
const outline = document.querySelector(".cursor-outline");
const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

if (isTouchDevice) {
    // Optimisation mobile : désactive les calculs souris et conserve l'animation CSS
    if (outline) {
        outline.style.display = 'none';
    }

    const sil = document.querySelector('.silhouette-bg');
    if (sil) {
        sil.style.transform = 'scale(1.05)';
    }
} else {
    window.addEventListener("mousemove", (e) => {
        // Animation fluide du cercle outline
        if (outline) {
            outline.animate({
                left: `${e.clientX}px`,
                top: `${e.clientY}px`
            }, { duration: 400, fill: "forwards" });
        }

        // Parallaxe Silhouette Background
        const sil = document.querySelector('.silhouette-bg');
        if (sil) {
            const x = (window.innerWidth / 2 - e.pageX) * 0.01;
            const y = (window.innerHeight / 2 - e.pageY) * 0.01;
            sil.style.transform = `scale(1.05) translate(${x}px, ${y}px)`;
        }
    });
}

// Effet de gonflement au survol des liens
document.querySelectorAll('a, button, .nav-item').forEach(link => {
    link.addEventListener('mouseenter', () => {
        if (outline) {
            outline.style.transform = 'translate(-50%, -50%) scale(1.5)';
            outline.style.backgroundColor = 'rgba(0, 85, 255, 0.1)';
        }
    });
    link.addEventListener('mouseleave', () => {
        if (outline) {
            outline.style.transform = 'translate(-50%, -50%) scale(1)';
            outline.style.backgroundColor = 'transparent';
        }
    });
});

// --- 4. TYPEWRITER EFFECT ---
function typewriter(element, text, speed = 50) {
    return new Promise((resolve) => {
        let index = 0;
        element.textContent = '';
        element.classList.add('typewriter');
        
        function type() {
            if (index < text.length) {
                element.textContent += text.charAt(index);
                index++;
                setTimeout(type, speed);
            } else {
                element.classList.add('complete');
                resolve();
            }
        }
        type();
    });
}

function applyTypewriter() {
    const h1 = document.querySelector('.hero-title');
    if (h1 && h1.closest('.active')) {
        const text = h1.textContent.trim();
        typewriter(h1, text, 60);
    }
}

// --- 5. EFFETS VISUELS SUPPLÉMENTAIRES ---
function applyHomeEffects() {
    const title = document.querySelector('.hero-title');
    let angle = 0;

    function breathe() {
        angle += 0.02;
        const y = Math.sin(angle) * 5;
        if (title && title.closest('.active')) { // N'anime que si la section est active
            title.style.transform = `translateY(${y}px)`;
        }
        requestAnimationFrame(breathe);
    }
    breathe();
}

// --- BIO INTERACTIVITÉ ---
const bioCard = document.getElementById('bioCard');
const bioAvatar = document.getElementById('bioAvatar');

if (bioCard && bioAvatar) {
    const onBioMove = (event) => {
        const rect = bioCard.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        bioCard.style.transform = `perspective(900px) rotateX(${y * 10}deg) rotateY(${x * 10}deg)`;
        bioAvatar.style.transform = `translateZ(48px) rotateX(${y * 8}deg) rotateY(${x * 8}deg)`;
    };

    bioCard.addEventListener('pointermove', onBioMove);
    bioCard.addEventListener('pointerleave', () => {
        bioCard.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
        bioAvatar.style.transform = 'translateZ(40px) scale(1.02)';
    });
}

// Effet Ripple (clic bleu) sur la barre de navigation
const navbar = document.querySelector('.glass-nav');
if (navbar) {
    navbar.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        const rect = this.getBoundingClientRect();
        ripple.style.left = `${e.clientX - rect.left}px`;
        ripple.style.top = `${e.clientY - rect.top}px`;
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });
}

// Modal projet
const projectModal = document.getElementById('projectModal');
const closeModal = document.getElementById('closeModal');
if (closeModal) {
    closeModal.addEventListener('click', () => {
        if (projectModal) {
            projectModal.classList.remove('open');
            projectModal.setAttribute('aria-hidden', 'true');
        }
    });
}

if (projectModal) {
    projectModal.addEventListener('click', (event) => {
        if (event.target === projectModal) {
            projectModal.classList.remove('open');
            projectModal.setAttribute('aria-hidden', 'true');
        }
    });
}

// --- 5. SCROLL REVEAL SYSTEM ---
function setupScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    reveals.forEach(reveal => {
        observer.observe(reveal);
    });
}

// ==================== AJOUTS DEPUIS TRAVIS ====================

// ==================== PROJECTS ====================
const projects = {};

function renderProjects(filter = 'all') {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    const entries = Object.entries(projects).filter(([_, data]) => filter === 'all' || data.category === filter);

    entries.forEach(([id, data]) => {
        const card = document.createElement('div');
        card.className = 'project-card reveal';
        card.innerHTML = `
            <img src="${data.preview}" alt="${data.title}">
            <div class="project-info">
                <h3>${data.title}</h3>
                <p>${data.description}</p>
                <small class="project-tags">${data.category.toUpperCase()} · ${data.tech}</small>
                <button class="btn-main open-project" data-project-id="${id}">Voir détails</button>
            </div>
        `;
        grid.appendChild(card);
    });

    setupScrollReveal();
}

function bindProjectFilters() {
    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            renderProjects(button.dataset.filter);
            setupProjectCardClicks();
        });
    });
}

function setupProjectCardClicks() {
    document.querySelectorAll('.open-project').forEach(btn => {
        btn.addEventListener('click', () => {
            openProject(btn.dataset.projectId);
        });
    });
}

function openProject(projectId) {
    const project = projects[projectId];
    if (!project) return;

    const titleEl = document.getElementById('project-detail-title');
    const descEl = document.getElementById('project-detail-description');
    const gallery = document.getElementById('project-gallery');

    if (titleEl) titleEl.textContent = project.title;
    if (descEl) descEl.textContent = project.description;
    const modal = document.getElementById('projectModal');
    const title = document.getElementById('modalTitle');
    const tech = document.getElementById('modalTech');
    const desc = document.getElementById('modalDescription');
    const images = document.getElementById('modalImages');

    if (title) title.textContent = project.title;
    if (tech) tech.textContent = `Technologies : ${project.tech}`;
    if (desc) desc.textContent = project.description;
    if (images) {
        images.innerHTML = '';
        project.media.forEach(item => {
            if (item.type === 'image') {
                const img = document.createElement('img');
                img.src = item.src;
                img.alt = item.caption || project.title;
                images.appendChild(img);
            }
        });
    }

    if (modal) {
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
    }

    // Maintenir l'onglet "Créations" actif pendant la visite d'un projet.
    navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#creations');
    });

    // Mettre à jour l'URL pour pouvoir partager ce projet.
    history.replaceState(null, '', `#project-${projectId}`);
}

function bindProjectClicks() {
    document.querySelectorAll('.project-card').forEach(card => {
        const id = card.dataset.projectId;
        if (!id) return;
        const open = () => openProject(id);

        const img = card.querySelector('img');
        const button = card.querySelector('[data-action="open-project"]');
        if (img) img.addEventListener('click', open);
        if (button) button.addEventListener('click', open);
    });

    const backBtn = document.getElementById('back-to-projects');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            showSection('#creations');
            history.replaceState(null, '', '#creations');
        });
    }
}

// --- LIVE PREVIEW / SHOWCASE ---
function initShowcase() {
    const showcaseItems = document.querySelectorAll('.showcase-item');
    showcaseItems.forEach(item => {
        item.addEventListener('click', () => {
            // Retire classe active de tous les items
            showcaseItems.forEach(i => i.classList.remove('active'));
            // Ajoute active à l'item cliqué
            item.classList.add('active');
            
            // Met à jour la description
            const tech = item.dataset.tech;
            const descriptions = {
                'React': 'Composants ultramodernes et performants',
                'Vue': 'Framework flexible et puissant',
                'TypeScript': 'Type-safe et code maintenable',
                'Node': 'Backend scalable et efficace'
            };
            
            const title = item.querySelector('h3').textContent;
            document.getElementById('preview-title').textContent = title;
            document.getElementById('preview-text').textContent = descriptions[tech] || 'Technologie de pointe';
        });
    });
}

// --- DRAG & DROP SKILLS ---
function initSkillsDragDrop() {
    const skillCards = document.querySelectorAll('.skill-card.draggable');
    
    skillCards.forEach(card => {
        card.addEventListener('dragstart', (e) => {
            e.dataTransfer.effectAllowed = 'move';
            card.classList.add('dragging');
            e.dataTransfer.setData('text/html', card.innerHTML);
        });
        
        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
        });
        
        card.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        });
        
        card.addEventListener('drop', (e) => {
            e.preventDefault();
            const otherCard = document.querySelector('.skill-card.dragging');
            if (otherCard && otherCard !== card) {
                // Swap animation
                const rect1 = card.getBoundingClientRect();
                const rect2 = otherCard.getBoundingClientRect();
                
                card.style.transform = `translate(${rect2.left - rect1.left}px, ${rect2.top - rect1.top}px)`;
                otherCard.style.transform = `translate(${rect1.left - rect2.left}px, ${rect1.top - rect2.top}px)`;
                
                setTimeout(() => {
                    card.style.transform = '';
                    otherCard.style.transform = '';
                }, 400);
            }
        });
    });
}

// --- FEEDBACK FORM ---
function initFeedbackForm() {
    const form = document.getElementById('feedbackForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const inputs = form.querySelectorAll('input, textarea');
        const name = inputs[0].value;
        const message = inputs[1].value;
        
        // Ajouter le feedback à la liste des testimonials
        const container = document.querySelector('.testimonials-container');
        if (container) {
            const newCard = document.createElement('div');
            newCard.className = 'testimonial-card';
            newCard.style.animation = 'slideInUp 0.6s ease-out';
            newCard.innerHTML = `
                <div class="testimonial-header">
                    <div class="testimonial-avatar">👤</div>
                    <div class="testimonial-info">
                        <h4>${name}</h4>
                        <p class="testimonial-role">Visiteur</p>
                    </div>
                    <div class="testimonial-rating">⭐⭐⭐⭐⭐</div>
                </div>
                <p class="testimonial-text">"${message}"</p>
            `;
            container.prepend(newCard);
        }
        
        // Reset form
        form.reset();
        
        // Message de confirmation
        const button = form.querySelector('button');
        const originalText = button.textContent;
        button.textContent = '✅ Merci!';
        setTimeout(() => {
            button.textContent = originalText;
        }, 3000);
    });
}

// --- MULTI-LANGUAGE SYSTEM ---
const translations = {
    fr: {
        home: 'Accueil',
        about: 'À Propos',
        services: 'Services',
        creations: 'Créations',
        competences: 'Compétences',
        contact: 'Contact',
        welcome: 'Bienvenue sur mon portfolio',
        tagline: 'Développeur créatif & innovant',
        servicesTitle: 'Nos Services',
        skillsTitle: 'Mes Compétences',
        livePreviewTitle: 'Aperçu Technique',
        feedbackTitle: 'Laisse ton avis!',
        namePlaceholder: 'Ton nom...',
        messagePlaceholder: 'Ton message...',
        submitBtn: 'Envoyer',
        language: 'Langue'
    },
    en: {
        home: 'Home',
        about: 'About',
        services: 'Services',
        creations: 'Projects',
        competences: 'Skills',
        contact: 'Contact',
        welcome: 'Welcome to my portfolio',
        tagline: 'Creative & innovative developer',
        servicesTitle: 'Our Services',
        skillsTitle: 'My Skills',
        livePreviewTitle: 'Technical Preview',
        feedbackTitle: 'Leave your feedback!',
        namePlaceholder: 'Your name...',
        messagePlaceholder: 'Your message...',
        submitBtn: 'Send',
        language: 'Language'
    }
};

let currentLanguage = localStorage.getItem('language') || 'fr';

function setLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('language', lang);
    updatePageLanguage();
}

function updatePageLanguage() {
    const t = translations[currentLanguage];
    
    // Update navigation
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (t[key]) el.textContent = t[key];
    });
    
    // Update placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (t[key]) el.placeholder = t[key];
    });
}

function initLanguageToggle() {
    const langToggle = document.getElementById('languageToggle');
    if (langToggle) {
        langToggle.textContent = currentLanguage === 'fr' ? '🇬🇧 EN' : '🇫🇷 FR';
        langToggle.addEventListener('click', () => {
            setLanguage(currentLanguage === 'fr' ? 'en' : 'fr');
            langToggle.textContent = currentLanguage === 'fr' ? '🇬🇧 EN' : '🇫🇷 FR';
        });
    }
}

// --- DYNAMIC THEME SYSTEM ---
const themes = {
    cyber: {
        primary: '#00CCFF',
        secondary: '#0055FF',
        accent: '#FF6B00',
        glow: 'rgba(0, 204, 255, 0.3)',
        name: 'Cyber'
    },
    matrix: {
        primary: '#00FF00',
        secondary: '#00AA00',
        accent: '#00FF00',
        glow: 'rgba(0, 255, 0, 0.3)',
        name: 'Matrix'
    },
    ocean: {
        primary: '#00D4FF',
        secondary: '#0066FF',
        accent: '#00FF88',
        glow: 'rgba(0, 212, 255, 0.3)',
        name: 'Ocean'
    },
    purple: {
        primary: '#DA00FF',
        secondary: '#8B00FF',
        accent: '#FF00DD',
        glow: 'rgba(218, 0, 255, 0.3)',
        name: 'Purple'
    },
    sunset: {
        primary: '#FF6B00',
        secondary: '#FF0000',
        accent: '#FFD700',
        glow: 'rgba(255, 107, 0, 0.3)',
        name: 'Sunset'
    }
};

let currentTheme = localStorage.getItem('theme') || 'cyber';

function applyTheme(themeName) {
    const theme = themes[themeName];
    if (!theme) return;
    
    currentTheme = themeName;
    localStorage.setItem('theme', themeName);
    
    const root = document.documentElement;
    root.style.setProperty('--primary-color', theme.primary);
    root.style.setProperty('--secondary-color', theme.secondary);
    root.style.setProperty('--accent-color', theme.accent);
    root.style.setProperty('--glow-color', theme.glow);
}

function createThemeMenu() {
    const existingMenu = document.getElementById('themeMenu');
    if (existingMenu) existingMenu.remove();
    
    const menu = document.createElement('div');
    menu.id = 'themeMenu';
    menu.className = 'theme-menu';
    
    Object.keys(themes).forEach(key => {
        const btn = document.createElement('button');
        btn.className = 'theme-btn' + (currentTheme === key ? ' active' : '');
        btn.textContent = themes[key].name;
        btn.style.backgroundColor = themes[key].primary;
        btn.addEventListener('click', () => {
            applyTheme(key);
            document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
        menu.appendChild(btn);
    });
    
    document.body.appendChild(menu);
}

function initThemeCustomization() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('dblclick', () => {
            createThemeMenu();
        });
    }
    
    // Apply saved theme on load
    applyTheme(currentTheme);
}

// --- INTELLIGENT RECOMMENDATIONS ---
const recommendations = {
    frontend: 'Excellente passion pour le Frontend! Consultez nos services Web.',
    backend: 'Intéressé par Backend? Découvrez nos solutions Node.js!',
    design: 'Créateur UX/UI? Explorez nos services de Design!',
    performance: 'Optimiseur de performance? Consultez nos compétences en optimisation!',
    react: 'Maîtrise React? Consultez nos projets React avancés!',
    typescript: 'TypeScript enthusiast? Retrouvez plus de projets TypeScript!'
};

let userInteractions = JSON.parse(localStorage.getItem('userInteractions')) || {
    visitedSections: {},
    hoveredSkills: [],
    timeSpent: {},
    lastRecommendation: null
};

function trackUserInteraction(type, value) {
    const now = Date.now();
    
    if (type === 'section') {
        userInteractions.visitedSections[value] = (userInteractions.visitedSections[value] || 0) + 1;
    } else if (type === 'skill') {
        if (!userInteractions.hoveredSkills.includes(value)) {
            userInteractions.hoveredSkills.push(value);
        }
    }
    
    localStorage.setItem('userInteractions', JSON.stringify(userInteractions));
    
    // Show recommendation after every 3 interactions
    if ((Object.values(userInteractions.visitedSections).reduce((a, b) => a + b, 0) +
         userInteractions.hoveredSkills.length) % 3 === 0) {
        showRecommendation();
    }
}

function getRecommendation() {
    const skills = userInteractions.hoveredSkills;
    const sections = Object.keys(userInteractions.visitedSections);
    
    for (let skill of skills) {
        const skillLower = skill.toLowerCase();
        for (let key in recommendations) {
            if (skillLower.includes(key) || key.includes(skillLower.substring(0, 4))) {
                return recommendations[key];
            }
        }
    }
    
    return recommendations[Object.keys(recommendations)[Math.floor(Math.random() * Object.keys(recommendations).length)]];
}

function showRecommendation() {
    if (userInteractions.lastRecommendation && Date.now() - userInteractions.lastRecommendation < 5000) return;
    
    const rec = getRecommendation();
    userInteractions.lastRecommendation = Date.now();
   localStorage.setItem('userInteractions', JSON.stringify(userInteractions));
    
    const notification = document.createElement('div');
    notification.className = 'recommendation-toast';
    notification.innerHTML = `💡 ${rec}`;
    notification.style.animation = 'slideInRight 0.4s ease-out';
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.4s ease-out reverse';
        setTimeout(() => notification.remove(), 400);
    }, 4000);
}

function initRecommendationSystem() {
    // Track skill hovers
    document.querySelectorAll('.skill-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            const skillName = card.querySelector('.skill-name')?.textContent || 'Skill';
            trackUserInteraction('skill', skillName);
        });
    });
    
    // Track section visits
    const sections = document.querySelectorAll('section[id]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                trackUserInteraction('section', entry.target.id.split('-')[0]);
            }
        });
    }, { threshold: 0.2 });
    
    sections.forEach(section => observer.observe(section));
}

// --- PERSONAL DASHBOARD ---
let dashboardStats = JSON.parse(localStorage.getItem('dashboardStats')) || {
    totalVisits: 0,
    totalTimeSpent: 0,
    sessionStart: Date.now(),
    projectsViewed: 0,
    skillsExplored: 0
};

function updateDashboardStats() {
    const now = Date.now();
    dashboardStats.totalTimeSpent += (now - dashboardStats.sessionStart) / 1000; // Convert to seconds
    dashboardStats.totalVisits += 1;
    dashboardStats.sessionStart = now;
    localStorage.setItem('dashboardStats', JSON.stringify(dashboardStats));
}

function openDashboard() {
    const dashboard = document.getElementById('dashboard') || createDashboard();
    dashboard.classList.add('open');
    
    // Update live stats
    const totalTime = Math.round(dashboardStats.totalTimeSpent);
    const hours = Math.floor(totalTime / 3600);
    const minutes = Math.floor((totalTime % 3600) / 60);
    
    dashboard.querySelector('.dashboard-visits').textContent = dashboardStats.totalVisits;
    dashboard.querySelector('.dashboard-time').textContent = `${hours}h ${minutes}m`;
    dashboard.querySelector('.dashboard-sections').textContent = Object.keys(userInteractions.visitedSections).length;
    dashboard.querySelector('.dashboard-skills').textContent = userInteractions.hoveredSkills.length;
}

function createDashboard() {
    const dashboard = document.createElement('div');
    dashboard.id = 'dashboard';
    dashboard.className = 'dashboard-modal';
    dashboard.innerHTML = `
        <div class="dashboard-content">
            <button class="close-modal" onclick="this.parentElement.parentElement.classList.remove('open')">✕</button>
            <h2>📊 Tableau De Bord Personnel</h2>
            <div class="dashboard-grid">
                <div class="dashboard-stat">
                    <div class="stat-icon">👁️</div>
                    <div class="stat-value dashboard-visits">0</div>
                    <div class="stat-label">Visites</div>
                </div>
                <div class="dashboard-stat">
                    <div class="stat-icon">⏱️</div>
                    <div class="stat-value dashboard-time">0h 0m</div>
                    <div class="stat-label">Temps passé</div>
                </div>
                <div class="dashboard-stat">
                    <div class="stat-icon">📍</div>
                    <div class="stat-value dashboard-sections">0</div>
                    <div class="stat-label">Sections</div>
                </div>
                <div class="dashboard-stat">
                    <div class="stat-icon">🎯</div>
                    <div class="stat-value dashboard-skills">0</div>
                    <div class="stat-label">Compétences</div>
                </div>
            </div>
            <button class="btn-main" onclick="localStorage.removeItem('dashboardStats'); localStorage.removeItem('userInteractions'); location.reload()">🔄 Réinitialiser</button>
        </div>
    `;
    document.body.appendChild(dashboard);
    return dashboard;
}

function initChatbotToggle() {
    if (!chatbotFab || !chatbotWidget || !chatbotClose) return;
    
    // Ouvrir le chatbot au clic sur le bouton flottant
    chatbotFab.addEventListener('click', () => {
        chatbotWidget.removeAttribute('hidden');
        chatbotFab.style.display = 'none';
        chatInput.focus();
    });
    
    // Fermer le chatbot au clic sur le bouton de fermeture
    chatbotClose.addEventListener('click', () => {
        chatbotWidget.setAttribute('hidden', '');
        chatbotFab.style.display = 'flex';
    });
    
    // Fermer le chatbot au clic en dehors (optionnel)
    document.addEventListener('click', (e) => {
        if (!chatbotWidget.hasAttribute('hidden') && 
            !chatbotWidget.contains(e.target) && 
            !chatbotFab.contains(e.target)) {
            // Vous pouvez décommenter la ligne suivante si vous voulez fermer en cliquant en dehors
            // chatbotWidget.setAttribute('hidden', '');
            // chatbotFab.style.display = 'flex';
        }
    });
}

function initDashboard() {
    // Add dashboard button to header
    const header = document.querySelector('header .nav-container');
    if (header && !document.getElementById('dashboardBtn')) {
        const btn = document.createElement('button');
        btn.id = 'dashboardBtn';
        btn.className = 'small-btn';
        btn.textContent = '📊';
        btn.title = 'Personal Dashboard';
        btn.addEventListener('click', openDashboard);
        header.insertBefore(btn, header.firstChild);
    }
    
    // Create dashboard modal
    createDashboard();
    
    // Update stats periodically
    setInterval(updateDashboardStats, 5000);
}


function initStoryTelling() {
    const sections = document.querySelectorAll('section');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const section = entry.target;
                
                // Add staggered reveal to all children
                const children = section.querySelectorAll('h1, h2, h3, p, .btn-main, .service-card, .skill-card, .showcase-item, .testimonial-card');
                children.forEach((el, index) => {
                    el.style.animation = `slideInUp 0.6s ease-out ${index * 0.1}s both`;
                });
                
                // Special effects for sections
                const badge = section.querySelector('.hero-badge');
                const title = section.querySelector('.section-title');
                
                if (badge) {
                    badge.style.animation = 'fadeInScale 0.6s ease-out';
                }
                if (title) {
                    title.style.animation = 'slideInRight 0.8s ease-out';
                }
                
                observer.unobserve(section);
            }
        });
    }, { threshold: 0.15 });
    
    sections.forEach(section => observer.observe(section));
}

window.addEventListener('DOMContentLoaded', () => {
    applyHomeEffects();
    applyTypewriter();
    setupScrollReveal();
    setupSkillAnimation();

    renderProjects();
    bindProjectFilters();
    setupProjectCardClicks();

    initTheme();
    initGameMode();
    initChatbot();
    initChatbotToggle();
    initPdfDownload();

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
            setTheme(current === 'dark' ? 'light' : 'dark');
        });
    }

    // S'assurer qu'on affiche la section active par défaut
    showSection('#home');
    
    // Initialiser le slider
    initSlider();
    
    // Initialize new features
    initShowcase();
    initSkillsDragDrop();
    initFeedbackForm();
    initStoryTelling();
    initLanguageToggle();
    initThemeCustomization();
    initRecommendationSystem();
    initDashboard();
    updatePageLanguage();

    // Loader / Splash Screen
    setTimeout(() => {
        const loader = document.getElementById('loader');
        if (loader) {
            // Add percentage display before hiding
            const content = loader.querySelector('.loader-content');
            if (content && !content.querySelector('.loader-percent')) {
                const percent = document.createElement('div');
                percent.className = 'loader-percent';
                percent.textContent = '100%';
                percent.style.cssText = `
                    color: #00CCFF;
                    font-size: 0.9rem;
                    margin-top: 15px;
                    font-weight: 700;
                    letter-spacing: 2px;
                    animation: fadeInScale 0.6s ease-out;
                `;
                content.appendChild(percent);
            }
            
            setTimeout(() => {
                loader.classList.add('hide');
                setTimeout(() => {
                    loader.style.display = 'none';
                }, 600);
            }, 500);
        }
    }, 2000);
});