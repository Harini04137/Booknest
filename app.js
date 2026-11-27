const BOOKS_KEY = "booknest_books";

// Get books from browser storage
function getBooks() {
  return JSON.parse(localStorage.getItem(BOOKS_KEY)) || [];
}

// Save books to browser storage
function saveBooks(books) {
  localStorage.setItem(BOOKS_KEY, JSON.stringify(books));
}

// Create star display
function getStars(rating) {
  if (!rating) return "Not rated yet";
  return "★".repeat(Number(rating)) + "☆".repeat(5 - Number(rating));
}

// Create status class
function getStatusClass(status) {
  return status.toLowerCase().replace(/\s+/g, "-");
}

// Create a book card
function createBookCard(book, showDelete = false) {
  const card = document.createElement("div");
  card.className = "book-card";

  card.innerHTML = `
    <h3>${book.title}</h3>
    <p>by ${book.author}</p>
    <p><strong>Genre:</strong> ${book.genre}</p>
    <div class="stars">${getStars(book.rating)}</div>
    <p class="status ${getStatusClass(book.status)}">${book.status}</p>
    ${book.comment ? `<p class="comment"><strong>Comment:</strong> ${book.comment}</p>` : ""}
    ${book.isPublic ? `<p><strong>Visibility:</strong> Public review</p>` : `<p><strong>Visibility:</strong> Private note</p>`}
  `;

  if (showDelete) {
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Remove";
    deleteBtn.onclick = () => deleteBook(book.id);
    card.appendChild(deleteBtn);
  }

  return card;
}

// Delete a book
function deleteBook(id) {
  const books = getBooks().filter(book => book.id !== id);
  saveBooks(books);
  renderShelf();
}

// Add book from My Shelf form
const bookForm = document.getElementById("bookForm");

if (bookForm) {
  bookForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const newBook = {
      id: Date.now(),
      title: document.getElementById("title").value.trim(),
      author: document.getElementById("author").value.trim(),
      genre: document.getElementById("genre").value,
      status: document.getElementById("status").value,
      rating: document.getElementById("rating").value,
      comment: document.getElementById("comment").value.trim(),
      isPublic: document.getElementById("isPublic").checked
    };

    const books = getBooks();
    books.push(newBook);
    saveBooks(books);

    bookForm.reset();
    renderShelf();
    alert("Book added to your shelf!");
  });
}

// Render My Shelf page
let currentShelfFilter = "All";

function renderShelf() {
  const shelfContainer = document.getElementById("shelfBooks");
  if (!shelfContainer) return;

  shelfContainer.innerHTML = "";

  const books = getBooks().filter(book => {
    return currentShelfFilter === "All" || book.status === currentShelfFilter;
  });

  if (books.length === 0) {
    shelfContainer.innerHTML = "<p>No books found in this category.</p>";
    return;
  }

  books.forEach(book => {
    shelfContainer.appendChild(createBookCard(book, true));
  });
}

// Shelf filter buttons
document.querySelectorAll(".filter-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(btn => {
      btn.classList.remove("active");
    });

    button.classList.add("active");
    currentShelfFilter = button.dataset.status;
    renderShelf();
  });
});

// Render genre page
let currentGenre = "All";

function renderGenreBooks() {
  const genreContainer = document.getElementById("genreBooks");
  if (!genreContainer) return;

  genreContainer.innerHTML = "";

  const books = getBooks().filter(book => {
    return currentGenre === "All" || book.genre === currentGenre;
  });

  if (books.length === 0) {
    genreContainer.innerHTML = "<p>No books added in this genre yet.</p>";
    return;
  }

  books.forEach(book => {
    genreContainer.appendChild(createBookCard(book, false));
  });
}

// Genre filter buttons
document.querySelectorAll(".genre-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".genre-btn").forEach(btn => {
      btn.classList.remove("active");
    });

    button.classList.add("active");
    currentGenre = button.dataset.genre;
    renderGenreBooks();
  });
});

// Open a selected genre from home page link
const urlParams = new URLSearchParams(window.location.search);
const selectedGenre = urlParams.get("genre");

if (selectedGenre) {
  currentGenre = selectedGenre;

  document.querySelectorAll(".genre-btn").forEach(button => {
    button.classList.toggle("active", button.dataset.genre === selectedGenre);
  });
}

// Show book details on book.html
function renderBookDetails() {
  const detailsContainer = document.getElementById("bookDetails");
  const reviewContainer = document.getElementById("reviewList");

  if (!detailsContainer || !reviewContainer) return;

  const books = getBooks();

  if (books.length === 0) {
    detailsContainer.innerHTML = "<h2>No book selected</h2><p>Add books from My Shelf first.</p>";
    return;
  }

  const book = books[books.length - 1];

  detailsContainer.innerHTML = `
    <h1>${book.title}</h1>
    <p class="book-author">by ${book.author}</p>
    <p><strong>Genre:</strong> ${book.genre}</p>
    <div class="stars">${getStars(book.rating)}</div>
    <p class="status ${getStatusClass(book.status)}">${book.status}</p>
    ${book.comment ? `<p class="comment">${book.comment}</p>` : ""}
  `;

  const publicReviews = getBooks().filter(item => item.isPublic && item.comment);

  if (publicReviews.length === 0) {
    reviewContainer.innerHTML = "<p>No public reviews yet.</p>";
  } else {
    publicReviews.forEach(review => {
      const reviewDiv = document.createElement("div");
      reviewDiv.className = "review";
      reviewDiv.innerHTML = `
        <h3>${review.title}</h3>
        <div class="stars">${getStars(review.rating)}</div>
        <p>${review.comment}</p>
      `;
      reviewContainer.appendChild(reviewDiv);
    });
  }
}

// Run page-specific functions
renderShelf();
renderGenreBooks();
renderBookDetails();