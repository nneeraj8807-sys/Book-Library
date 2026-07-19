let library = [
    { id: 1, title: "Object-Oriented Analysis and Design", author: "Grady Booch", category: "OOAD", isBorrowed: false },
    { id: 2, title: "Agile Software Development", author: "Robert C. Martin", category: "AT & CD", isBorrowed: true, borrower: "Alex" }
];

let borrowingHistory = [
    { title: "Agile Software Development", borrower: "Alex", action: "Borrowed", timestamp: "2026-07-18 14:30" }
];

const bookForm = document.getElementById('book-form');
const searchBar = document.getElementById('search-bar');
const filterCategory = document.getElementById('filter-category');
const booksGrid = document.getElementById('books-grid');
const historyLog = document.getElementById('history-log');

document.addEventListener('DOMContentLoaded', () => {
    renderLibrary();
    renderHistory();
});

bookForm.addEventListener('submit', addBook);
searchBar.addEventListener('input', renderLibrary);
filterCategory.addEventListener('change', renderLibrary);

function addBook(e) {
    e.preventDefault();

    const title = document.getElementById('book-title').value.trim();
    const author = document.getElementById('book-author').value.trim();
    const category = document.getElementById('book-category').value;

    const newBook = {
        id: Date.now(),
        title,
        author,
        category,
        isBorrowed: false
    };

    library.push(newBook);
    bookForm.reset();
    renderLibrary();
}

function toggleBorrowStatus(bookId) {
    const book = library.find(b => b.id === bookId);
    if (!book) return;

    const now = new Date().toLocaleString();

    if (!book.isBorrowed) {
        const borrowerName = prompt(`Enter borrower's name for "${book.title}":`);
        if (!borrowerName || borrowerName.trim() === "") return;

        book.isBorrowed = true;
        book.borrower = borrowerName.trim();

        borrowingHistory.unshift({
            title: book.title,
            borrower: book.borrower,
            action: "Borrowed",
            timestamp: now
        });
    } else {
        borrowingHistory.unshift({
            title: book.title,
            borrower: book.borrower,
            action: "Returned",
            timestamp: now
        });

        book.isBorrowed = false;
        delete book.borrower;
    }

    renderLibrary();
    renderHistory();
}

function deleteBook(bookId) {
    const bookIndex = library.findIndex(b => b.id === bookId);
    if (bookIndex !== -1) {
        if (confirm(`Are you sure you want to remove "${library[bookIndex].title}"?`)) {
            library.splice(bookIndex, 1);
            renderLibrary();
        }
    }
}

function renderLibrary() {
    const searchQuery = searchBar.value.toLowerCase();
    const selectedCategory = filterCategory.value;

    const filteredBooks = library.filter(book => {
        const matchesSearch = book.title.toLowerCase().includes(searchQuery) ||
            book.author.toLowerCase().includes(searchQuery);
        const matchesCategory = selectedCategory === "All" || book.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    booksGrid.innerHTML = '';

    if (filteredBooks.length === 0) {
        booksGrid.innerHTML = `<p class="empty-message">No matching books found.</p>`;
        return;
    }

    filteredBooks.forEach(book => {
        const bookCard = document.createElement('div');
        bookCard.className = 'book-card';

        bookCard.innerHTML = `
            <div>
                <span class="book-tag">${book.category}</span>
                <h3>${book.title}</h3>
                <p><strong>Author:</strong> ${book.author}</p>
                <p><strong>Status:</strong> ${book.isBorrowed ? `Borrowed by ${book.borrower}` : 'Available'}</p>
            </div>
            <div class="book-actions">
                <button class="btn btn-status ${book.isBorrowed ? 'borrowed' : 'available'}" onclick="toggleBorrowStatus(${book.id})">
                    ${book.isBorrowed ? 'Return Book' : 'Borrow Book'}
                </button>
                <button class="btn btn-danger" onclick="deleteBook(${book.id})">Remove</button>
            </div>
        `;
        booksGrid.appendChild(bookCard);
    });
}

function renderHistory() {
    historyLog.innerHTML = '';

    if (borrowingHistory.length === 0) {
        historyLog.innerHTML = `<tr><td colspan="4" class="text-center empty-message">No history available yet.</td></tr>`;
        return;
    }

    borrowingHistory.forEach(log => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${log.title}</strong></td>
            <td>${log.borrower}</td>
            <td><span style="color: ${log.action === 'Borrowed' ? '#dc2626' : '#166534'}; font-weight:bold;">${log.action}</span></td>
            <td><small>${log.timestamp}</small></td>
        `;
        historyLog.appendChild(tr);
    });
}