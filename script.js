document.addEventListener('DOMContentLoaded', () => {
    const BOOKS_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRCAXuxR-H0jiULx8qG5XjuJM__wsglsXLep9fD4bffmZ1eMz6VMBZ3VOxOa-pu-y0k354BHsmFsX1t/pub?gid=0&single=true&output=csv';
    const EVENTS_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRCAXuxR-H0jiULx8qG5XjuJM__wsglsXLep9fD4bffmZ1eMz6VMBZ3VOxOa-pu-y0k354BHsmFsX1t/pub?gid=886373178&single=true&output=csv';

    const FORMS_CONFIG = {
        readers: {
            actionUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSewYOrZPbuJabAi5eIEVEY5m73ChEjB1om2K-eC9SXaTXq3nA/formResponse',
            fields: {
                ticketId: 'entry.1762541465',
                fullName: 'entry.1902109762',
                className: 'entry.293554439',
                email: 'entry.947662456'
            }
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

    // --- 1. НАВІГАЦІЯ ---
    const navMenu = document.getElementById('navMenu');
    const burgerBtn = document.getElementById('burgerBtn');

    function switchSection(targetId) {
        if (!targetId) return;
        const targetEl = document.getElementById(targetId);
        if (!targetEl) return;

        document.querySelectorAll('.page-section').forEach(sec => sec.classList.remove('active'));
        targetEl.classList.add('active');

        document.querySelectorAll('.nav__link').forEach(link => {
            link.classList.toggle('active', link.getAttribute('data-target') === targetId);
        });
        navMenu?.classList.remove('open');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    document.addEventListener('click', (e) => {
        const navTrigger = e.target.closest('[data-target]');
        if (navTrigger) {
            e.preventDefault();
            switchSection(navTrigger.getAttribute('data-target'));
        }
    });

    burgerBtn?.addEventListener('click', () => navMenu?.classList.toggle('open'));

    // --- 2. МОДАЛЬНІ ВІКНА ---
    const authModal = document.getElementById('authModal');
    const ticketModal = document.getElementById('ticketModal');
    const bookModal = document.getElementById('bookModal');

    function openAuthModal(tabName) {
        authModal?.classList.add('open');
        document.querySelectorAll('.auth-tab').forEach(t =>
            t.classList.toggle('active', t.getAttribute('data-auth') === tabName)
        );
        document.querySelectorAll('.auth-form').forEach(f =>
            f.classList.toggle('active', f.id === `${tabName}Form`)
        );
    }

    document.getElementById('openRegisterBtn')?.addEventListener('click', () => openAuthModal('register'));
    document.getElementById('openLoginBtn')?.addEventListener('click', () => openAuthModal('login'));
    document.getElementById('closeModalBtn')?.addEventListener('click', () => authModal?.classList.remove('open'));
    document.getElementById('closeModalOverlay')?.addEventListener('click', () => authModal?.classList.remove('open'));
    document.querySelectorAll('.auth-tab').forEach(tab =>
        tab.addEventListener('click', () => openAuthModal(tab.getAttribute('data-auth')))
    );

    document.getElementById('closeTicketBtn')?.addEventListener('click', () => ticketModal?.classList.remove('open'));
    document.getElementById('closeTicketOverlay')?.addEventListener('click', () => ticketModal?.classList.remove('open'));
    document.getElementById('closeBookBtn')?.addEventListener('click', () => bookModal?.classList.remove('open'));
    document.getElementById('closeBookOverlay')?.addEventListener('click', () => bookModal?.classList.remove('open'));

    function showToast(message) {
        const toast = document.getElementById('toast');
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
    }

    // --- 3. ПАРСИНГ CSV ТА КАТАЛОГ ---
    let allBooks = [];
    const catalogGrid = document.getElementById('catalogGrid');
    const catalogMeta = document.getElementById('catalogMeta');
    const homeNewArrivalsGrid = document.getElementById('homeNewArrivalsGrid');
    const newArrivalsGrid = document.getElementById('newArrivalsGrid');
    const newArrivalsMeta = document.getElementById('newArrivalsMeta');
    const eventsGrid = document.getElementById('eventsGrid');
    const eventsMeta = document.getElementById('eventsMeta');
    const searchInput = document.getElementById('searchInput');
    const genreFilter = document.getElementById('genreFilter');
    const statusFilter = document.getElementById('statusFilter');

    const coverColors = ['#1f4e43', '#2c5e50', '#3b4d6b', '#5c3a21', '#2d5a27', '#6b2d5c', '#8c4a32'];
    const eventGradients = [
        'linear-gradient(135deg, #1f4e43 0%, #347a69 100%)',
        'linear-gradient(135deg, #2b3a55 0%, #4a638d 100%)',
        'linear-gradient(135deg, #6b3423 0%, #a3543b 100%)',
        'linear-gradient(135deg, #3c2a4d 0%, #654880 100%)'
    ];

    function parseCSV(csvText) {
        const rows = [];
        let row = [];
        let val = '';
        let inQuotes = false;

        for (let i = 0; i < csvText.length; i++) {
            const c = csvText[i];
            const n = csvText[i + 1];
            if (c === '"') {
                if (inQuotes && n === '"') { val += '"'; i++; }
                else { inQuotes = !inQuotes; }
            } else if (c === ',' && !inQuotes) {
                row.push(val.trim());
                val = '';
            } else if ((c === '\n' || (c === '\r' && n === '\n')) && !inQuotes) {
                if (c === '\r') i++;
                row.push(val.trim());
                if (row.some(cell => cell !== '')) rows.push(row);
                row = [];
                val = '';
            } else {
                val += c;
            }
        }
        if (val !== '' || row.length) {
            row.push(val.trim());
            if (row.some(cell => cell !== '')) rows.push(row);
        }
        return rows;
    }

    function getField(rowObj, keys) {
        for (const k of Object.keys(rowObj)) {
            const nk = k.toLowerCase().trim();
            if (keys.some(pk => nk === pk || nk.includes(pk))) return rowObj[k];
        }
        return '';
    }

    function escapeHTML(str) {
        const d = document.createElement('div');
        d.textContent = str || '';
        return d.innerHTML;
    }
    function normalizeImageUrl(rawUrl) {
        const url = String(rawUrl || '').trim();
        if (!url) return '';

        const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
        if (driveFileMatch) {
            return `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w600`;
        }

        const driveOpenMatch = url.match(/[?&]id=([^&]+)/i);
        if (url.includes('drive.google.com') && driveOpenMatch) {
            return `https://drive.google.com/thumbnail?id=${driveOpenMatch[1]}&sz=w600`;
        }

        return url;
    }

    function renderQrCode(container, payloadText) {
        if (!container) return;
        container.innerHTML = '';

        if (typeof QRCode !== 'undefined') {
            try {
                new QRCode(container, {
                    text: payloadText,
                    width: 96,
                    height: 96,
                    correctLevel: QRCode.CorrectLevel.M
                });
                return;
            } catch (err) {
                console.warn('QRCode lib fallback:', err);
            }
        }

        const img = document.createElement('img');
        img.width = 96;
        img.height = 96;
        img.alt = 'QR-код квитка';
        img.crossOrigin = 'anonymous';
        img.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(payloadText)}`;
        container.appendChild(img);
    }

    function mapRowsToBooks(rows) {
        if (rows.length < 2) return [];
        const headers = rows[0].map(h => h.replace(/^\uFEFF/, '').trim());
        return rows.slice(1).map((row, idx) => {
            const obj = {};
            headers.forEach((h, i) => { obj[h] = row[i] || ''; });

            const title = getField(obj, ['назва', 'title', 'книга', 'book', 'name']) || row[0] || 'Без назви';
            const author = getField(obj, ['автор', 'author', 'письменник']) || row[1] || 'Автор не вказаний';
            const genre = getField(obj, ['жанр', 'категорія', 'розділ', 'genre', 'category']) || 'Загальний фонд';
            const rawStatus = getField(obj, ['статус', 'наявність', 'status', 'availability']);
            const count = parseInt(getField(obj, ['кількість', 'примірників', 'count', 'quantity', 'qty']), 10);
            const isNew = getField(obj, ['новинка', 'new', 'isnew', 'is_new']).trim().toLowerCase() === 'так';
            const statusLower = rawStatus.toLowerCase();

            const isAvailable = !(
                statusLower.includes('немає') ||
                statusLower.includes('видано') ||
                statusLower.includes('на руках') ||
                statusLower.includes('зайнято') ||
                statusLower === 'false' ||
                statusLower === '0' ||
                (!isNaN(count) && count <= 0)
            );

            const statusText = rawStatus || (!isNaN(count)
                ? (count > 0 ? `В наявності (${count})` : 'На руках')
                : (isAvailable ? 'В наявності' : 'На руках'));

            return {
                id: getField(obj, ['id', 'код', 'isbn', 'артикул']) || `BK-${idx + 1}`,
                title,
                author,
                genre,
                isAvailable,
                statusText,
                cover: getField(obj, ['обкладинка', 'зображення', 'фото', 'cover', 'image', 'img']),
                description: getField(obj, ['опис', 'анотація', 'description', 'about']),
                year: getField(obj, ['рік', 'year']),
                isNew,
                color: coverColors[(idx + 1) % coverColors.length]
            };
        });
    }

   function createBookCardHTML(book) {
        const coverUrl = normalizeImageUrl(book.cover);
        const coverImg = /^https?:\/\//i.test(coverUrl)
            ? `<img src="${escapeHTML(coverUrl)}" alt="${escapeHTML(book.title)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none'">`
            : '';
        const badge = book.isNew ? `<span class="book-card__new-badge">Новинка</span>` : '';
        const btn = book.isAvailable
            ? `<button class="btn btn--sm btn--primary book-btn" data-book-id="${escapeHTML(String(book.id))}" data-book-title="${escapeHTML(book.title)}">Забронювати</button>`
            : `<button class="btn btn--sm btn--outline" disabled aria-disabled="true">Недоступна</button>`;

        return `
            <article class="book-card">
                <div class="book-card__cover" style="background-color:${book.color};">${badge}${coverImg}<span>${escapeHTML(book.genre)}</span></div>
                <div class="book-card__body">
                    <span class="book-card__tag">${escapeHTML(book.genre)}${book.year ? ` (${escapeHTML(book.year)})` : ''}</span>
                    <h3>${escapeHTML(book.title)}</h3>
                    <p class="book-card__author">${escapeHTML(book.author)}</p>
                    ${book.description ? `<p class="book-card__desc">${escapeHTML(book.description)}</p>` : ''}
                    <div class="book-card__footer">
                        <span class="status ${book.isAvailable ? 'status--available' : 'status--busy'}">${escapeHTML(book.statusText)}</span>
                        ${btn}
                    </div>
                </div>
            </article>`;
    }
        const badge = book.isNew ? `<span class="book-card__new-badge">Новинка</span>` : '';
        const btn = book.isAvailable
            ? `<button class="btn btn--sm btn--primary book-btn" data-book-id="${escapeHTML(String(book.id))}" data-book-title="${escapeHTML(book.title)}">Забронювати</button>`
            : `<button class="btn btn--sm btn--outline" disabled aria-disabled="true">Недоступна</button>`;

        return `
            <article class="book-card">
                <div class="book-card__cover" style="background-color:${book.color};">${badge}${coverImg}<span>${escapeHTML(book.genre)}</span></div>
                <div class="book-card__body">
                    <span class="book-card__tag">${escapeHTML(book.genre)}${book.year ? ` (${escapeHTML(book.year)})` : ''}</span>
                    <h3>${escapeHTML(book.title)}</h3>
                    <p class="book-card__author">${escapeHTML(book.author)}</p>
                    ${book.description ? `<p class="book-card__desc">${escapeHTML(book.description)}</p>` : ''}
                    <div class="book-card__footer">
                        <span class="status ${book.isAvailable ? 'status--available' : 'status--busy'}">${escapeHTML(book.statusText)}</span>
                        ${btn}
                    </div>
                </div>
            </article>`;
    }

    function populateGenreFilter(books) {
        if (!genreFilter) return;
        const prev = genreFilter.value;
        const genres = [...new Set(books.map(b => b.genre).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'uk'));
        genreFilter.innerHTML = '<option value="all">Усі жанри та розділи</option>';
        genres.forEach(g => {
            const opt = document.createElement('option');
            opt.value = g;
            opt.textContent = g;
            genreFilter.appendChild(opt);
        });
        if (genres.includes(prev)) genreFilter.value = prev;
    }

    function applyFilters() {
        if (!catalogGrid || !catalogMeta) return;
        const q = (searchInput?.value || '').toLowerCase().trim();
        const g = genreFilter?.value || 'all';
        const s = statusFilter?.value || 'all';

        const filtered = allBooks.filter(b =>
            (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)) &&
            (g === 'all' || b.genre === g) &&
            (s === 'all' || (s === 'available' && b.isAvailable) || (s === 'unavailable' && !b.isAvailable))
        );

        catalogMeta.textContent = `Знайдено видань: ${filtered.length} із ${allBooks.length}`;
        catalogGrid.innerHTML = filtered.length
            ? filtered.map(createBookCardHTML).join('')
            : `<div class="catalog-state"><h3>Книг за запитом не знайдено</h3></div>`;
    }

    function renderNewArrivals(books) {
        const newBooks = books.filter(b => b.isNew);
        if (newArrivalsMeta) newArrivalsMeta.textContent = `Нових надходжень: ${newBooks.length}`;
        const empty = `<div class="catalog-state"><h3>Наразі новинок немає</h3></div>`;
        if (newArrivalsGrid) newArrivalsGrid.innerHTML = newBooks.length ? newBooks.map(createBookCardHTML).join('') : empty;
        if (homeNewArrivalsGrid) {
            const top = newBooks.slice(0, 4);
            homeNewArrivalsGrid.innerHTML = top.length ? top.map(createBookCardHTML).join('') : empty;
        }
    }

    async function loadBooksFromSheet() {
        if (catalogGrid) catalogGrid.innerHTML = `<div class="catalog-state"><div class="loader"></div><p>Завантаження каталогу...</p></div>`;
        if (catalogMeta) catalogMeta.textContent = 'Синхронізація...';

        try {
            const res = await fetch(`${BOOKS_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const text = await res.text();
            if (/<!doctype html>|<html/i.test(text)) throw new Error('Отримано HTML замість CSV');

            allBooks = mapRowsToBooks(parseCSV(text));
            populateGenreFilter(allBooks);
            applyFilters();
            renderNewArrivals(allBooks);
        } catch (err) {
            console.error('Books error:', err);
            const msg = `<div class="catalog-state"><h3>Помилка завантаження каталогу</h3><p>${escapeHTML(err.message)}</p></div>`;
            if (catalogGrid) catalogGrid.innerHTML = msg;
            if (homeNewArrivalsGrid) homeNewArrivalsGrid.innerHTML = msg;
            if (catalogMeta) catalogMeta.textContent = err.message;
        }
    }

    async function loadEventsFromSheet() {
        if (!eventsGrid) return;
        eventsGrid.innerHTML = `<div class="catalog-state"><div class="loader"></div><p>Завантаження афіші...</p></div>`;

        try {
            const res = await fetch(`${EVENTS_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const rows = parseCSV(await res.text());
            const headers = (rows[0] || []).map(h => h.replace(/^\uFEFF/, '').trim());
            const events = rows.slice(1).map((row, idx) => {
                const obj = {};
                headers.forEach((h, i) => { obj[h] = row[i] || ''; });
                return {
                    title: getField(obj, ['назва', 'подія', 'захід', 'title', 'event']) || row[0] || 'Подія',
                    date: getField(obj, ['дата', 'date']) || 'Дата уточнюється',
                    time: getField(obj, ['час', 'time']) || '',
                    place: getField(obj, ['місце', 'локація', 'place']) || 'Читальна зала',
                    description: getField(obj, ['опис', 'анонс', 'description']) || '',
                    banner: getField(obj, ['банер', 'зображення', 'banner', 'image']),
                    gradient: eventGradients[(idx + 1) % eventGradients.length]
                };
            });

            if (eventsMeta) eventsMeta.textContent = `Заплановано заходів: ${events.length}`;
            eventsGrid.innerHTML = events.length ? events.map(ev => `
                <article class="poster-card">
                    <div class="poster-card__banner" style="background:${ev.gradient};">
                        ${ev.banner && ev.banner.startsWith('http') ? `<img src="${escapeHTML(ev.banner)}" alt="${escapeHTML(ev.title)}" loading="lazy" onerror="this.remove()">` : ''}
                        <span class="poster-card__date-badge">📅 ${escapeHTML(ev.date)}</span>
                        <span class="poster-card__place-pill">📍 ${escapeHTML(ev.place)}</span>
                    </div>
                    <div class="poster-card__body">
                        ${ev.time ? `<div class="poster-card__meta"><span>🕒 ${escapeHTML(ev.time)}</span></div>` : ''}
                        <h3 class="poster-card__title">${escapeHTML(ev.title)}</h3>
                        <p class="poster-card__desc">${escapeHTML(ev.description)}</p>
                        <div class="poster-card__footer">
                            <button class="btn btn--primary btn--sm event-reg-btn" data-event="${escapeHTML(ev.title)}">Записатися на подію</button>
                        </div>
                    </div>
                </article>`).join('') : `<div class="catalog-state"><h3>Подій немає</h3></div>`;
        } catch (err) {
            console.error('Events error:', err);
            eventsGrid.innerHTML = `<div class="catalog-state"><h3>Помилка завантаження афіші</h3><p>${escapeHTML(err.message)}</p></div>`;
        }
    }

    // --- 4. ВІДПРАВКА У GOOGLE ФОРМИ ---
    async function submitToGoogleForm(actionUrl, payloadMap) {
        const body = new URLSearchParams();
        Object.entries(payloadMap).forEach(([k, v]) => { if (k) body.append(k, v ?? ''); });
        await fetch(actionUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
            body: body.toString()
        });
    }

    document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fullName = document.getElementById('regFullName').value.trim();
        const className = document.getElementById('regClass').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const ticketId = `LYC-${Math.floor(100000 + Math.random() * 900000)}`;

        await submitToGoogleForm(FORMS_CONFIG.readers.actionUrl, {
            [FORMS_CONFIG.readers.fields.ticketId]: ticketId,
            [FORMS_CONFIG.readers.fields.fullName]: fullName,
            [FORMS_CONFIG.readers.fields.className]: className,
            [FORMS_CONFIG.readers.fields.email]: email
        });

        localStorage.setItem('lyceum_reader', JSON.stringify({ ticketId, fullName, className, email }));

        document.getElementById('ticketName').textContent = fullName;
        document.getElementById('ticketMeta').textContent = `Клас: ${className || '—'} • ${email}`;
        document.getElementById('ticketNumber').textContent = ticketId;

       renderQrCode(document.getElementById('ticketQr'), JSON.stringify({ ticketId, fullName, email }));
        document.getElementById('ticketVerifyStatus').textContent = 'Дані надіслано у форму Readers. Перевірте появу рядка в таблиці.';

        authModal?.classList.remove('open');
        ticketModal?.classList.add('open');
        e.target.reset();
    });

    document.getElementById('downloadTicketPngBtn')?.addEventListener('click', async () => {
        if (typeof html2canvas === 'undefined') return;
        const canvas = await html2canvas(document.getElementById('readerCardExport'), { scale: 2, backgroundColor: null });
        const a = document.createElement('a');
        a.download = `${document.getElementById('ticketNumber').textContent || 'reader-card'}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
    });

    document.getElementById('bookOrderForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const bookId = document.getElementById('orderBookId').value;
        const bookTitle = document.getElementById('orderBookTitle').value;
        const readerName = document.getElementById('orderReaderName').value.trim();
        const ticketId = document.getElementById('orderTicketId').value.trim();
        const pickupDate = document.getElementById('orderDate').value;

        await submitToGoogleForm(FORMS_CONFIG.bookings.actionUrl, {
            [FORMS_CONFIG.bookings.fields.bookId]: bookId,
            [FORMS_CONFIG.bookings.fields.bookTitle]: bookTitle,
            [FORMS_CONFIG.bookings.fields.readerName]: pickupDate ? `${readerName} (дата: ${pickupDate})` : readerName,
            [FORMS_CONFIG.bookings.fields.ticketId]: ticketId
        });

        bookModal?.classList.remove('open');
        showToast(`Бронювання «${bookTitle}» передано у Google Форму.`);
        e.target.reset();
    });

    document.getElementById('bookingForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Заявку прийнято!');
        e.target.reset();
    });

    document.getElementById('loginForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        authModal?.classList.remove('open');
        showToast('Вхід виконано.');
        e.target.reset();
    });

    document.addEventListener('click', (e) => {
        const bookBtn = e.target.closest('.book-btn');
        if (bookBtn && !bookBtn.disabled) {
            const saved = JSON.parse(localStorage.getItem('lyceum_reader') || '{}');
            document.getElementById('orderBookId').value = bookBtn.dataset.bookId || '';
            document.getElementById('orderBookTitle').value = bookBtn.dataset.bookTitle || '';
            document.getElementById('orderReaderName').value = saved.fullName || '';
            document.getElementById('orderTicketId').value = saved.ticketId || '';
            bookModal?.classList.add('open');
            return;
        }
        const evBtn = e.target.closest('.event-reg-btn');
        if (evBtn && !evBtn.disabled) {
            evBtn.textContent = 'Ви записані ✓';
            evBtn.classList.remove('btn--primary');
            evBtn.classList.add('btn--secondary');
            evBtn.disabled = true;
            showToast(`Ви записані на подію: «${evBtn.dataset.event}»`);
        }
    });

    searchInput?.addEventListener('input', applyFilters);
    genreFilter?.addEventListener('change', applyFilters);
    statusFilter?.addEventListener('change', applyFilters);
    document.getElementById('refreshCatalogBtn')?.addEventListener('click', loadBooksFromSheet);
    document.getElementById('refreshNewArrivalsBtn')?.addEventListener('click', loadBooksFromSheet);
    document.getElementById('refreshEventsBtn')?.addEventListener('click', loadEventsFromSheet);

    loadBooksFromSheet();
    loadEventsFromSheet();
});
