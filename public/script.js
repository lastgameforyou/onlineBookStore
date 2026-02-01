function searchBooks() {
    const search = document.getElementById('search').value;
    fetch(`/books?search=${search}`)
      .then(response => response.json())
      .then(books => displayBooks(books))
      .catch(error => console.error('Error:', error));
};
  
function displayBooks(books) {
  const bookList = document.getElementById('book-list');
  bookList.innerHTML = '';
  books.forEach(book => {
    const bookItem = document.createElement('div');
    bookItem.classList.add('book-item');
    bookItem.innerHTML = `
      <img src="${book.img}" alt="${book.title}" style="width:100px; height:auto;"/>
      <h3>${book.title}</h3>
      <p>Author: ${book.author}</p>
      <p>Provider: ${book.provider}</p>
      <p>Price: $${book.price}</p>
      <button onclick="deleteBook(${book.id})">Delete</button>
      <button onclick="updateProperties(${book.id}, '${book.title}', '${book.img}', '${book.author}', '${book.provider}', ${book.price})">Update</button>
    `;
    bookList.appendChild(bookItem);
  });
};
  
function toggleModal(modalId) {
  const modal = document.getElementById(modalId);
  
  if (modal.style.display === 'none') {
    modal.style.display = 'block';
    clearFormInputs(modalId);
  } else {
    modal.style.display = 'none';
  }
};

function clearFormInputs(modalId) {
  const modal = document.getElementById(modalId);
  modal.querySelectorAll('input').forEach(input => input.value = '');
};

function addBook() {
  const title = document.getElementById('title').value;
  const img = document.getElementById('img').value;
  const author = document.getElementById('author').value;
  const provider = document.getElementById('provider').value;
  const price = document.getElementById('price').value;

  fetch('/books', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, img, author, provider, price })
  })
  .then(response => response.json())
  .then(data => {
    console.log('Book added:', data);
    toggleModal('add-book-modal');
    searchBooks();
  })
  .catch(error => console.error('Error:', error));
};
  
function deleteBook(id) {
  fetch('/books/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  })
  .then(response => response.json())
  .then(data => {
    console.log('Book deleted:', data);
    searchBooks();
  })
  .catch(error => console.error('Error:', error));
};
  
let currentBookId = null;

function updateProperties(id, title, img, author, provider, price) {
  currentBookId = id;
  document.getElementById('update-title').value = title || '';
  document.getElementById('update-img').value = img || '';
  document.getElementById('update-author').value = author || '';
  document.getElementById('update-provider').value = provider || '';
  document.getElementById('update-price').value = price || '';
  toggleModal('update-properties-modal');
};

function submitUpdates() {
  const updatedTitle = document.getElementById('update-title').value;
  const updatedImg = document.getElementById('update-img').value;
  const updatedAuthor = document.getElementById('update-author').value;
  const updatedProvider = document.getElementById('update-provider').value;
  const updatedPrice = document.getElementById('update-price').value;

  const updates = { id: currentBookId };
  if (updatedTitle) updates.title = updatedTitle;
  if (updatedImg) updates.img = updatedImg;
  if (updatedAuthor) updates.author = updatedAuthor;
  if (updatedProvider) updates.provider = updatedProvider;
  if (updatedPrice) updates.price = parseFloat(updatedPrice);

  fetch('/books/update', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  })
  .then(response => response.json())
  .then(data => {
    console.log('Book updated:', data);
    toggleModal('update-properties-modal');
    searchBooks();
  })
  .catch(error => console.error('Error:', error));
};