import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ReadingListContext } from '../context/ReadingListContext';

function ReadingListPage() {
  const { readingList, removeBook, clearList } =
    useContext(ReadingListContext);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>My Reading List</h1>
        <p>
          You have {readingList.length}{' '}
          {readingList.length === 1 ? 'book' : 'books'} in your reading list.
        </p>
      </div>

      {readingList.length === 0 ? (
        <div className="empty-state">
          <h2>Your reading list is empty</h2>
          <p>Browse our catalogue and add books you would like to read.</p>
          <Link to="/" className="back-link">
            Browse Books
          </Link>
        </div>
      ) : (
        <>
          <div className="book-grid">
            {readingList.map((book) => (
              <div className="book-card" key={book.id}>
                <div className="book-info">
                  <h3>{book.title}</h3>
                  <p>Author: {book.author}</p>

                  {book.genre && (
                    <p>Genre: {book.genre.name || book.genre}</p>
                  )}

                  {book.description && (
                    <p>{book.description}</p>
                  )}
                </div>

                <div className="book-actions">
                  <Link
                    to={`/books/${book.id}`}
                    className="back-link"
                  >
                    View Details
                  </Link>

                  <button
                    type="button"
                    onClick={() => removeBook(book.id)}
                    className="remove-button"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="reading-list-actions">
            <button
              type="button"
              onClick={clearList}
              className="remove-button"
            >
              Clear Reading List
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default ReadingListPage;