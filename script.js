const FORM_SHARE_LINKS = {
    readers: 'https://docs.google.com/forms/d/e/1FAIpQLSewYOrZPbuJabAi5eIEVEY5m73ChEjB1om2K-eC9SXaTXq3nA/viewform',
    bookings: 'https://docs.google.com/forms/d/e/1FAIpQLSfMJEgxh_wsx1WYvWkhw2ZEsfNO1gb6B9pqDhkX4SoJXZxaNw/viewform'
};

const FORMS_CONFIG = {
    readers: {
        actionUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSewYOrZPbuJabAi5eIEVEY5m73ChEjB1om2K-eC9SXaTXq3nA/formResponse',
        fields: {
            ticketId: 'entry.1762541465',
            fullName: 'entry.1902109762',
            className: 'entry.293554439',
            email: 'entry.947662456'
        },
        verifyCsvUrl: ''
    },
    bookings: {
        actionUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSfMJEgxh_wsx1WYvWkhw2ZEsfNO1gb6B9pqDhkX4SoJXZxaNw/formResponse',
        fields: {
            bookId: 'entry.237381780',
            bookTitle: 'entry.2089758949',
            readerName: 'entry.152537728',
            ticketId: 'entry.576415210'
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    // 1. СПОВІЩЕННЯ (TOAST)
    function showToast(message) {
        const toast = document.getElementById('toast');
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
    }

    // 2. ПЕРЕМИКАННЯ СТОРІНОК (НАВІГАЦІЯ ТА КНОПКИ З data-target)
    const sections = document.querySelectorAll('.page-section');
    const navLinks = document.querySelectorAll('.nav__link');
    const navMenu = document.getElementById('navMenu');
    const burgerBtn = document.getElementById('burgerBtn');

    function switchPage(targetId) {
        sections.forEach(sec => {
            sec.classList.toggle('active', sec.id === targetId);
        });
        navLinks.forEach(link => {
            link.classList.toggle('active', link.dataset.target === targetId);
        });
        // Закриваємо мобільне меню при переході
        if (navMenu) navMenu.classList.remove('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    document.querySelectorAll('[data-target]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            const target = el.dataset.target;
            if (target) switchPage(target);
        });
    });

    // Бургер-меню для телефонів
    if (burgerBtn && navMenu) {
        burgerBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // 3. УПРАВЛІННЯ МОДАЛЬНИМИ ВІКНАМИ
    const authModal = document.getElementById('authModal');
    const ticketModal = document.getElementById('ticketModal');
    const bookModal = document.getElementById('bookModal');

    function openModal(modal) {
        if (modal) modal.classList.add('active');
    }

    function closeModal(modal) {
        if (modal) modal.classList.remove('active');
    }

    // Кнопки відкриття Входу / Реєстрації
    const openLoginBtn = document.getElementById('openLoginBtn');
    const openRegisterBtn = document.getElementById('openRegisterBtn');

    if (openLoginBtn) {
        openLoginBtn.addEventListener('click', () => {
            openModal(authModal);
            switchAuthTab('login');
        });
    }

    if (openRegisterBtn) {
        openRegisterBtn.addEventListener('click', () => {
            openModal(authModal);
            switchAuthTab('register');
        });
    }

    // Закриття модалок по хрестику та фону
    document.getElementById('closeModalBtn')?.addEventListener('click', () => closeModal(authModal));
    document.getElementById('closeModalOverlay')?.addEventListener('click', () => closeModal(authModal));

    document.getElementById('closeTicketBtn')?.addEventListener('click', () => closeModal(ticketModal));
    document.getElementById('closeTicketOverlay')?.addEventListener('click', () => closeModal(ticketModal));

    document.getElementById('closeBookBtn')?.addEventListener('click', () => closeModal(bookModal));
    document.getElementById('closeBookOverlay')?.addEventListener('click', () => closeModal(bookModal));

    // Перемикання вкладок у вікні авторизації (Реєстрація / Вхід)
    const authTabs = document.querySelectorAll('.auth-tab');
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');

    function switchAuthTab(tabName) {
        authTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.auth === tabName);
        });
        if (registerForm && loginForm) {
            registerForm.classList.toggle('active', tabName === 'register');
            loginForm.classList.toggle('active', tabName === 'login');
        }
    }

    authTabs.forEach(tab => {
        tab.addEventListener('click', () => switchAuthTab(tab.dataset.auth));
    });

    // 4. ВІДПРАВКА ДАНИХ У GOOGLE ФОРМУ (У фоновому режимі)
    async function submitToGoogleForm(actionUrl, dataObj) {
        const formData = new URLSearchParams();
        for (const [key, value] of Object.entries(dataObj)) {
            if (key) formData.append(key, value);
        }
        try {
            await fetch(actionUrl, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: formData.toString()
            });
            return true;
        } catch (err) {
            console.error('Помилка відправки у Google Форму:', err);
            return false;
        }
    }

    // 5. РЕЄСТРАЦІЯ ЧИТАЧА ТА ГЕНЕРАЦІЯ QR-КВИТКА
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const fullName = document.getElementById('regFullName').value.trim();
            const role = document.getElementById('regRole').value;
            const classVal = document.getElementById('regClass').value.trim() || role;
            const email = document.getElementById('regEmail').value.trim();
            const ticketId = 'LYC-' + Math.floor(100000 + Math.random() * 900000);

            // Відправляємо в Google Form Readers
            const cfg = FORMS_CONFIG.readers;
            await submitToGoogleForm(cfg.actionUrl, {
                [cfg.fields.ticketId]: ticketId,
                [cfg.fields.fullName]: fullName,
                [cfg.fields.className]: classVal,
                [cfg.fields.email]: email
            });

            // Заповнюємо картку квитка
            document.getElementById('ticketName').textContent = fullName;
            document.getElementById('ticketMeta').textContent = `Клас/Роль: ${classVal} • Email: ${email}`;
            document.getElementById('ticketNumber').textContent = ticketId;
            document.getElementById('ticketVerifyStatus').textContent = 'Дані успішно надіслано до реєстру бібліотеки!';

            // Генеруємо QR-код
            const qrContainer = document.getElementById('ticketQr');
            qrContainer.innerHTML = '';
            if (typeof QRCode !== 'undefined') {
                new QRCode(qrContainer, {
                    text: `${ticketId} | ${fullName}`,
                    width: 96,
                    height: 96
                });
            }

            closeModal(authModal);
            openModal(ticketModal);
            showToast('Читацький квиток створено!');
            registerForm.reset();
        });
    }

    // Завантаження квитка у PNG
    const downloadTicketPngBtn = document.getElementById('downloadTicketPngBtn');
    if (downloadTicketPngBtn) {
        downloadTicketPngBtn.addEventListener('click', () => {
            const card = document.getElementById('readerCardExport');
            if (typeof html2canvas !== 'undefined' && card) {
                html2canvas(card, { scale: 2 }).then(canvas => {
                    const link = document.createElement('a');
                    link.download = `${document.getElementById('ticketNumber').textContent}.png`;
                    link.href = canvas.toDataURL('image/png');
                    link.click();
                });
            } else {
                showToast('Бібліотека експорту ще завантажується...');
            }
        });
    }

    // 6. ОБРОБКА ФОРМИ БРОНЮВАННЯ НА СТОРІНЦІ "БРОНЮВАННЯ"
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const title = document.getElementById('bookTitleInput').value.trim();
            const name = document.getElementById('studentName').value.trim();
            const studentClass = document.getElementById('studentClass').value.trim();
            const date = document.getElementById('pickupDate').value;

            const cfg = FORMS_CONFIG.bookings;
            await submitToGoogleForm(cfg.actionUrl, {
                [cfg.fields.bookId]: 'MANUAL-' + date,
                [cfg.fields.bookTitle]: title,
                [cfg.fields.readerName]: `${name} (${studentClass})`,
                [cfg.fields.ticketId]: 'Заявка з сайту'
            });

            showToast('Заявку на бронювання успішно надіслано!');
            bookingForm.reset();
        });
    }
});
