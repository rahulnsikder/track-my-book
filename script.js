let books = JSON.parse(localStorage.getItem("books")) || [];
let editIndex = null;

const bookForm = document.getElementById("book-form");
const bookList = document.getElementById("book-list");
const submitBtn = bookForm.querySelector("button[type='submit']");

function getStatusClass(status) {
    if (status === "Want to Read") return "want";
    if (status === "Reading") return "reading";
    if (status === "Finished") return "finished";
    return "";
}

function displayBooks() {
    bookList.innerHTML = "";
    books.forEach((book, index) => {
        const bookDiv = document.createElement("div");
        bookDiv.classList.add("book-item");

        bookDiv.innerHTML = `
            <div class="book-details">
                <strong>${book.title}</strong>&nbsp;&nbsp;&nbsp;by&nbsp;&nbsp;&nbsp;${book.author}
                <em>(${book.publication || "No Publication"}, ${book.year || "No Year"})</em>  
                - <span class="status ${getStatusClass(book.status)}">${book.status}</span>
            </div>
            <div class="book-actions">
                <button class="edit-btn" onclick="editBook(${index})">Edit</button>
                <button class="delete-btn" onclick="deleteBook(${index})">Delete</button>
            </div>
        `;
        bookList.appendChild(bookDiv);
    });

    updateStats();
}

function updateStats() {
    const total = books.length;
    const wantCount = books.filter(b => b.status === "Want to Read").length;
    const readingCount = books.filter(b => b.status === "Reading").length;
    const finishedCount = books.filter(b => b.status === "Finished").length;

    document.getElementById("total-books").textContent = total;
    document.getElementById("want-count").textContent = wantCount;
    document.getElementById("reading-count").textContent = readingCount;
    document.getElementById("finished-count").textContent = finishedCount;
}


bookForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const author = document.getElementById("author").value.trim();
    const publication = document.getElementById("publication").value.trim();
    const year = document.getElementById("year").value.trim();
    const status = document.getElementById("status").value;

    if (editIndex === null) {
        // Add new book
        books.push({ title, author, publication, year, status });
    } else {
        // Update existing book at the same position
        books[editIndex] = { title, author, publication, year, status };
        editIndex = null; // reset
        submitBtn.textContent = "Add Book"; // change button back
    }

    localStorage.setItem("books", JSON.stringify(books));
    displayBooks();
    bookForm.reset();
});

function deleteBook(index) {
    books.splice(index, 1);
    localStorage.setItem("books", JSON.stringify(books));
    displayBooks();
}

function editBook(index) {
    const book = books[index];
    document.getElementById("title").value = book.title;
    document.getElementById("author").value = book.author;
    document.getElementById("publication").value = book.publication;
    document.getElementById("year").value = book.year;
    document.getElementById("status").value = book.status;

    editIndex = index;
    submitBtn.textContent = "Update Book";
}
displayBooks();

function searchBook() {
    const query = document.getElementById("searchBox").value.trim().toLowerCase();
    const searchResultsContainer = document.getElementById("searchResults");

    // Always clear the search results before adding new ones
    searchResultsContainer.innerHTML = "";

    if (query === "") {
        // If search is empty, hide results
        searchResultsContainer.style.display = "none";
        return;
    }

    const filteredBooks = books.filter(book =>
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.publication.toLowerCase().includes(query)
    );

    if (filteredBooks.length > 0) {
        filteredBooks.forEach((book, index) => {
            const bookItem = document.createElement("div");
            bookItem.classList.add("book-item");

            bookItem.innerHTML = `
                <span class="book-title"><strong>${book.title}</strong></span>  
                &nbsp;by&nbsp;<span class="book-author"><strong>${book.author}</strong></span>, 
                <span class="book-publication">${book.publication}</span> 
                (${book.status})
                <button class="edit-btn" onclick="editBook(${index})">Edit</button>
                <button class="delete-btn" onclick="deleteBook(${index})">Delete</button>
            `;

            searchResultsContainer.appendChild(bookItem);
        });

        searchResultsContainer.style.display = "block";
    } else {
        searchResultsContainer.innerHTML = "<p>No matching books found.</p>";
        searchResultsContainer.style.display = "block";
    }
}


document.getElementById("searchInput").addEventListener("input", function () {
    const query = this.value.toLowerCase();
    const bookItems = document.querySelectorAll("#bookList .book-item");

    bookItems.forEach(item => {
        const title = item.querySelector(".book-title").textContent.toLowerCase();
        const author = item.querySelector(".book-author").textContent.toLowerCase();
        const publication = item.querySelector(".book-publication").textContent.toLowerCase();

        if (title.includes(query) || author.includes(query) || publication.includes(query)) {
            item.style.display = "";
        } else {
            item.style.display = "none";
        }
    });
});
document.getElementById("searchInput").addEventListener("input", function () {
    const query = this.value.trim().toLowerCase();

    if (query === "") {
        renderBooks(books);
        return;
    }

    const filteredBooks = books.filter(book => 
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.publication.toLowerCase().includes(query)
    );

    renderBooks(filteredBooks, query);
});

function highlightText(text, query) {
    if (!query) return text;
    const escapedQuery = query.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(${escapedQuery})`, "gi");

    return text.replace(regex, '<span class="highlight">$1</span>');
}

function renderBooks(bookArray, query = "") {
    const bookList = document.getElementById("bookList");
    bookList.innerHTML = "";
    bookArray.forEach((book, index) => {
        const bookItem = document.createElement("div");
        bookItem.classList.add("book-item");
        const highlightMatch = (text) => {
            if (!query) return text;
            const regex = new RegExp(`(${query})`, "gi");
            return text.replace(regex, `<span class="highlight">$1</span>`);
        };

    bookItem.innerHTML = `
        <strong>${highlightText(book.title, query)}</strong>
        <span class="by-text">by</span>
        <strong>${highlightText(book.author, query)}</strong>,
        <span class="book-publication">${highlightText(book.publication, query)}</span>
        (${highlightText(book.status, query)})
        <button class="edit-btn" onclick="editBook(${book.originalIndex})">Edit</button>
        <button class="delete-btn" onclick="deleteBook(${book.originalIndex})">Delete</button>
    `;

        bookList.appendChild(bookItem);
    });
}

