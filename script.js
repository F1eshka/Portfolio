// --- Анімація появи блоків при скролі (Reveal) ---
const revealElements = document.querySelectorAll('.reveal, .reveal-step');

const revealOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
};

const revealOnScroll = new IntersectionObserver(function(entries, observer) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            
            // Якщо це блок з метриками, запускаємо лічильники
            if (entry.target.classList.contains('metrics-grid')) {
                startCounters();
            }
            observer.unobserve(entry.target);
        }
    });
}, revealOptions);

revealElements.forEach(el => revealOnScroll.observe(el));


// --- Анімація лічильників (плавні цифри з фіксованим часом 2 секунди) ---
let countersStarted = false;
function startCounters() {
    if (countersStarted) return;
    countersStarted = true;
    
    const counters = document.querySelectorAll('.counter');
    const duration = 2000; // Час анімації в мілісекундах (2 секунди)

    counters.forEach(counter => {
        const target = +counter.getAttribute('data-target');
        const start = +counter.innerText;
        const startTime = performance.now();

        const updateCounter = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Формула для плавного уповільнення в кінці (easeOut)
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentVal = Math.floor(start + (target - start) * easeOut);
            counter.innerText = currentVal;

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                counter.innerText = target;
            }
        };
        
        requestAnimationFrame(updateCounter);
    });
}


// --- Логіка для FAQ Акордеона ---
const accordionHeaders = document.querySelectorAll('.accordion-header');

accordionHeaders.forEach(header => {
    header.addEventListener('click', function() {
        const item = this.parentElement;
        const content = item.querySelector('.accordion-content');
        
        const isActive = item.classList.contains('active');
        
        // Закриваємо всі інші відкриті вкладки
        document.querySelectorAll('.accordion-item').forEach(otherItem => {
            otherItem.classList.remove('active');
            otherItem.querySelector('.accordion-content').style.maxHeight = null;
        });

        // Якщо клікнули на закритий — відкриваємо його
        if (!isActive) {
            item.classList.add('active');
            content.style.maxHeight = content.scrollHeight + "px";
        }
    });
});


// --- БУРГЕР МЕНЮ ---
const burgerBtn = document.getElementById('burgerBtn');
const headerMenu = document.getElementById('headerMenu');
const menuLinks = document.querySelectorAll('.header-menu a');

if (burgerBtn && headerMenu) {
    burgerBtn.addEventListener('click', () => {
        burgerBtn.classList.toggle('active');
        headerMenu.classList.toggle('active');
    });

    menuLinks.forEach(link => {
        link.addEventListener('click', () => {
            burgerBtn.classList.remove('active');
            headerMenu.classList.remove('active');
        });
    });
}


// --- ВІДПРАВКА В GOOGLE ТАБЛИЦЮ + TOAST ---
const form = document.getElementById('tg-form');
const submitBtn = document.getElementById('submitBtn');
const toast = document.getElementById('toast');
const closeToastBtn = document.getElementById('closeToast');
let toastTimeout;

const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxaMSV9S2KRgeREb2SVp9lPyNT_-mSA_710z7v4oZ37VolT8if8Xas4PjQN3TdYLNVZ/exec';

// Керування плашкою
function showToast() {
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(hideToast, 5000);
}

function hideToast() {
    toast.classList.remove('show');
}

if (closeToastBtn) {
    closeToastBtn.addEventListener('click', hideToast);
}

// Обробка форми
if (form) {
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const originalBtnText = submitBtn.innerText;
        submitBtn.innerText = 'Відправка...';
        submitBtn.disabled = true;

        const formData = {
            name: document.getElementById('userName').value,
            contact: document.getElementById('userContact').value,
            niche: document.getElementById('userNiche').value
        };

        try {
            await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(formData)
            });

            showToast();
            form.reset();
        } catch (error) {
            console.error('Помилка:', error);
            alert('Помилка відправки. Спробуйте ще раз.');
        } finally {
            submitBtn.innerText = originalBtnText;
            submitBtn.disabled = false;
        }
    });
}