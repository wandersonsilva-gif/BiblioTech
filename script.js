// ===== BiblioTech - Sistema de Gestão de Biblioteca =====

document.addEventListener('DOMContentLoaded', function () {
    // ===== DATA STORE (localStorage) =====
    const STORAGE_KEYS = {
        BOOKS: 'bibliotech_books',
        LOANS: 'bibliotech_loans',
        LOGGED_IN: 'bibliotech_logged_in'
    };

    function getBooks() {
        const data = localStorage.getItem(STORAGE_KEYS.BOOKS);
        return data ? JSON.parse(data) : [];
    }

    function saveBooks(books) {
        localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
    }

    function getLoans() {
        const data = localStorage.getItem(STORAGE_KEYS.LOANS);
        return data ? JSON.parse(data) : [];
    }

    function saveLoans(loans) {
        localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(loans));
    }

    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    }

    // ===== DOM ELEMENTS =====
    const loginScreen = document.getElementById('login-screen');
    const app = document.getElementById('app');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const loginUser = document.getElementById('login-user');
    const loginPass = document.getElementById('login-pass');

    const sidebar = document.getElementById('sidebar');
    const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
    const btnLogout = document.getElementById('btn-logout');
    const navItems = document.querySelectorAll('.nav-item');
    const pageTitle = document.getElementById('page-title');
    const currentDateEl = document.getElementById('current-date');

    // Dashboard
    const statTotalBooks = document.getElementById('stat-total-books');
    const statAvailableBooks = document.getElementById('stat-available-books');
    const statActiveLoans = document.getElementById('stat-active-loans');
    const statOverdue = document.getElementById('stat-overdue');
    const recentLoansList = document.getElementById('recent-loans-list');
    const quickAddBook = document.getElementById('quick-add-book');
    const quickAddLoan = document.getElementById('quick-add-loan');

    // Books
    const searchBooksInput = document.getElementById('search-books');
    const btnOpenAddBook = document.getElementById('btn-open-add-book');
    const bookFormContainer = document.getElementById('book-form-container');
    const bookForm = document.getElementById('book-form');
    const bookFormTitle = document.getElementById('book-form-title');
    const bookEditId = document.getElementById('book-edit-id');
    const bookTitle = document.getElementById('book-title');
    const bookAuthor = document.getElementById('book-author');
    const bookIsbn = document.getElementById('book-isbn');
    const bookCategory = document.getElementById('book-category');
    const bookQuantity = document.getElementById('book-quantity');
    const btnCloseBookForm = document.getElementById('btn-close-book-form');
    const btnCancelBook = document.getElementById('btn-cancel-book');
    const booksTbody = document.getElementById('books-tbody');
    const booksEmpty = document.getElementById('books-empty');
    const booksCount = document.getElementById('books-count');

    // Loans
    const searchLoansInput = document.getElementById('search-loans');
    const btnOpenAddLoan = document.getElementById('btn-open-add-loan');
    const loanFormContainer = document.getElementById('loan-form-container');
    const loanForm = document.getElementById('loan-form');
    const loanBook = document.getElementById('loan-book');
    const loanReader = document.getElementById('loan-reader');
    const loanDate = document.getElementById('loan-date');
    const loanReturnDate = document.getElementById('loan-return-date');
    const btnCloseLoanForm = document.getElementById('btn-close-loan-form');
    const btnCancelLoan = document.getElementById('btn-cancel-loan');
    const activeLoansTbody = document.getElementById('active-loans-tbody');
    const activeLoansEmpty = document.getElementById('active-loans-empty');
    const activeLoansCount = document.getElementById('active-loans-count');
    const historyTbody = document.getElementById('history-tbody');
    const historyEmpty = document.getElementById('history-empty');
    const historyCount = document.getElementById('history-count');
    const tabBtns = document.querySelectorAll('.tab-btn');

    // Modal
    const modalConfirm = document.getElementById('modal-confirm');
    const modalTitle = document.getElementById('modal-title');
    const modalMessage = document.getElementById('modal-message');
    const modalCancelBtn = document.getElementById('modal-cancel');
    const modalConfirmBtn = document.getElementById('modal-confirm-btn');

    // Toast
    const toastContainer = document.getElementById('toast-container');

    let modalCallback = null;

    // ===== UTILITY FUNCTIONS =====
    function formatDate(dateStr) {
        if (!dateStr) return '-';
        const parts = dateStr.split('-');
        return parts[2] + '/' + parts[1] + '/' + parts[0];
    }

    function getTodayStr() {
        const d = new Date();
        return d.toISOString().split('T')[0];
    }

    function isOverdue(returnDateStr) {
        return new Date(returnDateStr) < new Date(getTodayStr());
    }

    function showToast(message, type) {
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle'
        };
        const toast = document.createElement('div');
        toast.className = 'toast toast-' + type;
        toast.innerHTML = '<i class="' + icons[type] + '"></i><span class="toast-message">' + message + '</span>';
        toastContainer.appendChild(toast);
        setTimeout(function () {
            toast.classList.add('toast-exit');
            setTimeout(function () {
                toast.remove();
            }, 300);
        }, 3000);
    }

    function showModal(title, message, callback) {
        modalTitle.textContent = title;
        modalMessage.textContent = message;
        modalCallback = callback;
        modalConfirm.style.display = 'flex';
    }

    function hideModal() {
        modalConfirm.style.display = 'none';
        modalCallback = null;
    }

    // ===== CURRENT DATE =====
    function updateCurrentDate() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        currentDateEl.textContent = now.toLocaleDateString('pt-BR', options);
    }

    // ===== AUTH =====
    function checkAuth() {
        if (localStorage.getItem(STORAGE_KEYS.LOGGED_IN) === 'true') {
            showApp();
        }
    }

    function showApp() {
        loginScreen.style.display = 'none';
        app.style.display = 'flex';
        updateCurrentDate();
        navigateTo('dashboard');
    }

    function logout() {
        localStorage.removeItem(STORAGE_KEYS.LOGGED_IN);
        app.style.display = 'none';
        loginScreen.style.display = 'flex';
        loginUser.value = '';
        loginPass.value = '';
        loginError.style.display = 'none';
    }

    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const user = loginUser.value.trim();
        const pass = loginPass.value.trim();
        if (user === 'admin' && pass === 'admin123') {
            localStorage.setItem(STORAGE_KEYS.LOGGED_IN, 'true');
            showApp();
        } else {
            loginError.style.display = 'flex';
            loginError.querySelector('span').textContent = 'Usuário ou senha incorretos!';
            loginPass.value = '';
            loginPass.focus();
        }
    });

    btnLogout.addEventListener('click', function () {
        showModal('Sair do Sistema', 'Tem certeza que deseja sair?', function () {
            logout();
            hideModal();
        });
    });

    // ===== NAVIGATION =====
    function navigateTo(pageName) {
        document.querySelectorAll('.page').forEach(function (p) {
            p.classList.remove('active');
        });
        document.getElementById('page-' + pageName).classList.add('active');

        navItems.forEach(function (item) {
            item.classList.remove('active');
            if (item.dataset.page === pageName) {
                item.classList.add('active');
            }
        });

        var titles = { dashboard: 'Dashboard', books: 'Livros', loans: 'Empréstimos' };
        pageTitle.textContent = titles[pageName] || 'Dashboard';

        // Close sidebar on mobile
        sidebar.classList.remove('open');

        // Refresh data
        if (pageName === 'dashboard') refreshDashboard();
        if (pageName === 'books') renderBooks();
        if (pageName === 'loans') {
            refreshLoanBookOptions();
            renderLoans();
        }
    }

    navItems.forEach(function (item) {
        item.addEventListener('click', function (e) {
            e.preventDefault();
            navigateTo(this.dataset.page);
        });
    });

    btnToggleSidebar.addEventListener('click', function () {
        sidebar.classList.toggle('open');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function (e) {
        if (window.innerWidth <= 768 && sidebar.classList.contains('open')) {
            if (!sidebar.contains(e.target) && e.target !== btnToggleSidebar) {
                sidebar.classList.remove('open');
            }
        }
    });

    // Quick actions
    quickAddBook.addEventListener('click', function () {
        navigateTo('books');
        setTimeout(function () { openBookForm(); }, 100);
    });

    quickAddLoan.addEventListener('click', function () {
        navigateTo('loans');
        setTimeout(function () { openLoanForm(); }, 100);
    });

    // ===== DASHBOARD =====
    function refreshDashboard() {
        var books = getBooks();
        var loans = getLoans();
        var activeLoans = loans.filter(function (l) { return l.status === 'active'; });
        var overdueLoans = activeLoans.filter(function (l) { return isOverdue(l.returnDate); });

        var totalQty = books.reduce(function (sum, b) { return sum + b.quantity; }, 0);
        var loanedQty = activeLoans.length;
        var availableQty = totalQty - loanedQty;

        statTotalBooks.textContent = totalQty;
        statAvailableBooks.textContent = availableQty < 0 ? 0 : availableQty;
        statActiveLoans.textContent = loanedQty;
        statOverdue.textContent = overdueLoans.length;

        // Recent loans
        var recentActive = activeLoans.slice(-5).reverse();
        if (recentActive.length === 0) {
            recentLoansList.innerHTML = '<div class="empty-state-small"><i class="fas fa-inbox"></i><p>Nenhum empréstimo registrado</p></div>';
        } else {
            recentLoansList.innerHTML = recentActive.map(function (loan) {
                var book = books.find(function (b) { return b.id === loan.bookId; });
                var bookTitle = book ? book.title : 'Livro removido';
                var overdue = isOverdue(loan.returnDate);
                var statusClass = overdue ? 'status-overdue' : 'status-active';
                var statusText = overdue ? 'Atrasado' : 'Ativo';
                return '<div class="recent-item">' +
                    '<div class="recent-item-info">' +
                    '<strong>' + escapeHtml(bookTitle) + '</strong>' +
                    '<span>' + escapeHtml(loan.reader) + ' • Devolução: ' + formatDate(loan.returnDate) + '</span>' +
                    '</div>' +
                    '<span class="status-badge ' + statusClass + '">' + statusText + '</span>' +
                    '</div>';
            }).join('');
        }
    }

    function escapeHtml(text) {
        var div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ===== BOOKS CRUD =====
    function openBookForm(bookId) {
        bookFormContainer.style.display = 'block';
        bookForm.reset();
        bookEditId.value = '';

        if (bookId) {
            var book = getBooks().find(function (b) { return b.id === bookId; });
            if (book) {
                bookFormTitle.innerHTML = '<i class="fas fa-edit"></i> Editar Livro';
                bookEditId.value = book.id;
                bookTitle.value = book.title;
                bookAuthor.value = book.author;
                bookIsbn.value = book.isbn || '';
                bookCategory.value = book.category || 'Ficção';
                bookQuantity.value = book.quantity;
            }
        } else {
            bookFormTitle.innerHTML = '<i class="fas fa-plus-circle"></i> Cadastrar Novo Livro';
        }

        bookFormContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function closeBookForm() {
        bookFormContainer.style.display = 'none';
        bookForm.reset();
        bookEditId.value = '';
    }

    btnOpenAddBook.addEventListener('click', function () { openBookForm(); });
    btnCloseBookForm.addEventListener('click', closeBookForm);
    btnCancelBook.addEventListener('click', closeBookForm);

    bookForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var books = getBooks();
        var editId = bookEditId.value;

        var bookData = {
            title: bookTitle.value.trim(),
            author: bookAuthor.value.trim(),
            isbn: bookIsbn.value.trim(),
            category: bookCategory.value,
            quantity: parseInt(bookQuantity.value) || 1
        };

        if (editId) {
            var idx = books.findIndex(function (b) { return b.id === editId; });
            if (idx !== -1) {
                books[idx] = Object.assign({}, books[idx], bookData);
                showToast('Livro atualizado com sucesso!', 'success');
            }
        } else {
            bookData.id = generateId();
            bookData.createdAt = getTodayStr();
            books.push(bookData);
            showToast('Livro cadastrado com sucesso!', 'success');
        }

        saveBooks(books);
        closeBookForm();
        renderBooks();
    });

    function deleteBook(bookId) {
        var loans = getLoans();
        var hasActiveLoan = loans.some(function (l) { return l.bookId === bookId && l.status === 'active'; });
        if (hasActiveLoan) {
            showToast('Não é possível excluir: livro possui empréstimo ativo!', 'error');
            return;
        }

        showModal('Excluir Livro', 'Tem certeza que deseja excluir este livro? Esta ação não pode ser desfeita.', function () {
            var books = getBooks().filter(function (b) { return b.id !== bookId; });
            saveBooks(books);
            renderBooks();
            hideModal();
            showToast('Livro excluído com sucesso!', 'success');
        });
    }

    function getAvailableQuantity(bookId) {
        var loans = getLoans();
        var activeLoansForBook = loans.filter(function (l) { return l.bookId === bookId && l.status === 'active'; });
        var book = getBooks().find(function (b) { return b.id === bookId; });
        if (!book) return 0;
        return book.quantity - activeLoansForBook.length;
    }

    function renderBooks(filter) {
        var books = getBooks();
        var searchTerm = (filter || searchBooksInput.value).toLowerCase().trim();

        var filtered = books;
        if (searchTerm) {
            filtered = books.filter(function (b) {
                return b.title.toLowerCase().includes(searchTerm) || b.author.toLowerCase().includes(searchTerm);
            });
        }

        booksCount.textContent = filtered.length + ' livro' + (filtered.length !== 1 ? 's' : '');

        if (filtered.length === 0) {
            booksTbody.innerHTML = '';
            booksEmpty.style.display = 'block';
            document.getElementById('books-table').style.display = 'none';
        } else {
            booksEmpty.style.display = 'none';
            document.getElementById('books-table').style.display = 'table';
            booksTbody.innerHTML = filtered.map(function (book) {
                var available = getAvailableQuantity(book.id);
                var availClass = available > 0 ? 'color: var(--success); font-weight: 700;' : 'color: var(--accent); font-weight: 700;';
                return '<tr>' +
                    '<td><strong>' + escapeHtml(book.title) + '</strong></td>' +
                    '<td>' + escapeHtml(book.author) + '</td>' +
                    '<td>' + escapeHtml(book.isbn || '-') + '</td>' +
                    '<td><span class="badge">' + escapeHtml(book.category || '-') + '</span></td>' +
                    '<td>' + book.quantity + '</td>' +
                    '<td style="' + availClass + '">' + available + '</td>' +
                    '<td><div class="table-actions">' +
                    '<button class="btn-icon edit" onclick="window.editBook(\'' + book.id + '\')" title="Editar"><i class="fas fa-edit"></i></button>' +
                    '<button class="btn-icon delete" onclick="window.deleteBook(\'' + book.id + '\')" title="Excluir"><i class="fas fa-trash"></i></button>' +
                    '</div></td>' +
                    '</tr>';
            }).join('');
        }
    }

    searchBooksInput.addEventListener('input', function () {
        renderBooks(this.value);
    });

    // Expose to global for inline onclick
    window.editBook = function (id) { openBookForm(id); };
    window.deleteBook = function (id) { deleteBook(id); };

    // ===== LOANS =====
    function refreshLoanBookOptions() {
        var books = getBooks();
        loanBook.innerHTML = '<option value="">Selecione um livro</option>';
        books.forEach(function (book) {
            var available = getAvailableQuantity(book.id);
            if (available > 0) {
                var option = document.createElement('option');
                option.value = book.id;
                option.textContent = book.title + ' - ' + book.author + ' (' + available + ' disponível)';
                loanBook.appendChild(option);
            }
        });
    }

    function openLoanForm() {
        refreshLoanBookOptions();
        loanFormContainer.style.display = 'block';
        loanForm.reset();
        loanDate.value = getTodayStr();

        // Default return date: 14 days from now
        var returnDate = new Date();
        returnDate.setDate(returnDate.getDate() + 14);
        loanReturnDate.value = returnDate.toISOString().split('T')[0];

        loanFormContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function closeLoanForm() {
        loanFormContainer.style.display = 'none';
        loanForm.reset();
    }

    btnOpenAddLoan.addEventListener('click', function () { openLoanForm(); });
    btnCloseLoanForm.addEventListener('click', closeLoanForm);
    btnCancelLoan.addEventListener('click', closeLoanForm);

    loanForm.addEventListener('submit', function (e) {
        e.preventDefault();

        var bookId = loanBook.value;
        var reader = loanReader.value.trim();
        var date = loanDate.value;
        var returnDateVal = loanReturnDate.value;

        if (!bookId || !reader || !date || !returnDateVal) {
            showToast('Preencha todos os campos obrigatórios!', 'error');
            return;
        }

        if (new Date(returnDateVal) <= new Date(date)) {
            showToast('A data de devolução deve ser posterior à data do empréstimo!', 'error');
            return;
        }

        var available = getAvailableQuantity(bookId);
        if (available <= 0) {
            showToast('Este livro não está disponível para empréstimo!', 'error');
            return;
        }

        var loans = getLoans();
        loans.push({
            id: generateId(),
            bookId: bookId,
            reader: reader,
            loanDate: date,
            returnDate: returnDateVal,
            status: 'active',
            returnedAt: null
        });

        saveLoans(loans);
        closeLoanForm();
        renderLoans();
        showToast('Empréstimo registrado com sucesso!', 'success');
    });

    function returnLoan(loanId) {
        showModal('Devolver Livro', 'Confirmar a devolução deste livro?', function () {
            var loans = getLoans();
            var idx = loans.findIndex(function (l) { return l.id === loanId; });
            if (idx !== -1) {
                loans[idx].status = 'returned';
                loans[idx].returnedAt = getTodayStr();
                saveLoans(loans);
                renderLoans();
                hideModal();
                showToast('Livro devolvido com sucesso!', 'success');
            }
        });
    }

    window.returnLoan = function (id) { returnLoan(id); };

    function renderLoans(filter) {
        var loans = getLoans();
        var books = getBooks();
        var searchTerm = (filter || searchLoansInput.value).toLowerCase().trim();

        var activeLoans = loans.filter(function (l) { return l.status === 'active'; });
        var returnedLoans = loans.filter(function (l) { return l.status === 'returned'; });

        if (searchTerm) {
            activeLoans = activeLoans.filter(function (l) {
                var book = books.find(function (b) { return b.id === l.bookId; });
                var bookTitle = book ? book.title.toLowerCase() : '';
                return bookTitle.includes(searchTerm) || l.reader.toLowerCase().includes(searchTerm);
            });
            returnedLoans = returnedLoans.filter(function (l) {
                var book = books.find(function (b) { return b.id === l.bookId; });
                var bookTitle = book ? book.title.toLowerCase() : '';
                return bookTitle.includes(searchTerm) || l.reader.toLowerCase().includes(searchTerm);
            });
        }

        // Active loans
        activeLoansCount.textContent = activeLoans.length + ' empréstimo' + (activeLoans.length !== 1 ? 's' : '');

        if (activeLoans.length === 0) {
            activeLoansTbody.innerHTML = '';
            activeLoansEmpty.style.display = 'block';
            document.getElementById('active-loans-table').style.display = 'none';
        } else {
            activeLoansEmpty.style.display = 'none';
            document.getElementById('active-loans-table').style.display = 'table';
            activeLoansTbody.innerHTML = activeLoans.map(function (loan) {
                var book = books.find(function (b) { return b.id === loan.bookId; });
                var bookTitleText = book ? book.title : 'Livro removido';
                var overdue = isOverdue(loan.returnDate);
                var statusClass = overdue ? 'status-overdue' : 'status-active';
                var statusText = overdue ? 'Atrasado' : 'Em dia';
                return '<tr>' +
                    '<td><strong>' + escapeHtml(bookTitleText) + '</strong></td>' +
                    '<td>' + escapeHtml(loan.reader) + '</td>' +
                    '<td>' + formatDate(loan.loanDate) + '</td>' +
                    '<td>' + formatDate(loan.returnDate) + '</td>' +
                    '<td><span class="status-badge ' + statusClass + '">' + statusText + '</span></td>' +
                    '<td><button class="btn btn-success btn-sm" onclick="window.returnLoan(\'' + loan.id + '\')"><i class="fas fa-undo"></i> Devolver</button></td>' +
                    '</tr>';
            }).join('');
        }

        // History
        historyCount.textContent = returnedLoans.length + ' devolução' + (returnedLoans.length !== 1 ? 'ões' : '');

        if (returnedLoans.length === 0) {
            historyTbody.innerHTML = '';
            historyEmpty.style.display = 'block';
            document.getElementById('history-table').style.display = 'none';
        } else {
            historyEmpty.style.display = 'none';
            document.getElementById('history-table').style.display = 'table';
            historyTbody.innerHTML = returnedLoans.reverse().map(function (loan) {
                var book = books.find(function (b) { return b.id === loan.bookId; });
                var bookTitleText = book ? book.title : 'Livro removido';
                return '<tr>' +
                    '<td><strong>' + escapeHtml(bookTitleText) + '</strong></td>' +
                    '<td>' + escapeHtml(loan.reader) + '</td>' +
                    '<td>' + formatDate(loan.loanDate) + '</td>' +
                    '<td>' + formatDate(loan.returnDate) + '</td>' +
                    '<td><span class="status-badge status-returned">' + formatDate(loan.returnedAt) + '</span></td>' +
                    '</tr>';
            }).join('');
        }
    }

    searchLoansInput.addEventListener('input', function () {
        renderLoans(this.value);
    });

    // ===== TABS =====
    tabBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            tabBtns.forEach(function (b) { b.classList.remove('active'); });
            this.classList.add('active');
            document.querySelectorAll('.tab-content').forEach(function (tc) { tc.classList.remove('active'); });
            document.getElementById('tab-' + this.dataset.tab).classList.add('active');
        });
    });

    // ===== MODAL EVENTS =====
    modalCancelBtn.addEventListener('click', hideModal);
    modalConfirmBtn.addEventListener('click', function () {
        if (modalCallback) modalCallback();
    });
    document.querySelector('.modal-overlay')?.addEventListener('click', hideModal);

    // ===== SEED DATA (if empty) =====
    function seedData() {
        if (getBooks().length === 0) {
            var sampleBooks = [
                { id: generateId(), title: 'Dom Casmurro', author: 'Machado de Assis', isbn: '978-85-359-0277-3', category: 'Romance', quantity: 3, createdAt: '2025-01-15' },
                { id: generateId(), title: 'O Alquimista', author: 'Paulo Coelho', isbn: '978-85-325-2684-5', category: 'Ficção', quantity: 5, createdAt: '2025-01-20' },
                { id: generateId(), title: 'Harry Potter e a Pedra Filosofal', author: 'J.K. Rowling', isbn: '978-85-325-1292-3', category: 'Aventura', quantity: 4, createdAt: '2025-02-01' },
                { id: generateId(), title: 'Sapiens: Uma Breve História da Humanidade', author: 'Yuval Noah Harari', isbn: '978-85-254-3257-8', category: 'História', quantity: 2, createdAt: '2025-02-10' },
                { id: generateId(), title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-01-323-5088-4', category: 'Tecnologia', quantity: 3, createdAt: '2025-03-01' },
                { id: generateId(), title: 'O Pequeno Príncipe', author: 'Antoine de Saint-Exupéry', isbn: '978-85-952-0042-7', category: 'Infantil', quantity: 6, createdAt: '2025-03-15' }
            ];
            saveBooks(sampleBooks);

            var books = getBooks();
            var sampleLoans = [
                { id: generateId(), bookId: books[0].id, reader: 'Maria Silva', loanDate: '2026-02-01', returnDate: '2026-02-15', status: 'active', returnedAt: null },
                { id: generateId(), bookId: books[2].id, reader: 'João Santos', loanDate: '2026-02-05', returnDate: '2026-02-19', status: 'active', returnedAt: null },
                { id: generateId(), bookId: books[1].id, reader: 'Ana Oliveira', loanDate: '2026-01-20', returnDate: '2026-02-03', status: 'active', returnedAt: null },
                { id: generateId(), bookId: books[4].id, reader: 'Pedro Costa', loanDate: '2026-01-10', returnDate: '2026-01-24', status: 'returned', returnedAt: '2026-01-22' }
            ];
            saveLoans(sampleLoans);
        }
    }

    // ===== INIT =====
    seedData();
    checkAuth();
});