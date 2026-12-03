import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ReadingListContext } from '../context/ReadingListContext';
import { AuthContext } from '../context/AuthContext';

function ReadingListPage() {
  const { readingList, removeBook, clearList } =
    useContext(ReadingListContext);

  const { token } = useContext(AuthContext);

  const [submittingBookId, setSubmittingBookId] = useState(null);
  const [feedback, setFeedback] = useState({
    bookId: null,
    type: '',
    message: '',
  });

  const API_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:3000';

  const handleBorrowRequest = async (book) => {
    setSubmittingBookId(book.id);
    setFeedback({
      bookId: book.id,
      type: '',
      message: '',
    });

    try {
      await axios.post(
        `${API_URL}/borrow-requests`,
        {
          bookId: book.id,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setFeedback({
        bookId: book.id,
        type: 'success',
        message: 'Your borrow request has been submitted successfully.',
      });
    } catch (err) {
      console.error('Borrow request failed:', err);

      const errorMessage = err.response?.data?.message;

      setFeedback({
        bookId: book.id,
        type: 'error',
        message: Array.isArray(errorMessage)
          ? errorMessage.join(', ')
          : errorMessage || 'Could not submit your borrow request. Please try again.',
      });
    } finally {
      setSubmittingBookId(null);
    }
  };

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
          {!token && (
            <p>
              Please <Link to="/login">log in</Link> to submit
              book borrowing requests.
            </p>
          )}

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

                {feedback.bookId === book.id && feedback.message && (
                  <p
                    className={
                      feedback.type === 'success'
                        ? 'success-message'
                        : 'error-message'
                    }
                  >
                    {feedback.message}
                  </p>
                )}

                <div className="book-actions">
                  <Link
                    to={`/books/${book.id}`}
                    className="back-link"
                  >
                    View Details
                  </Link>

                  {token && (
                    <button
                      type="button"
                      onClick={() => handleBorrowRequest(book)}
                      disabled={submittingBookId !== null}
                    >
                      {submittingBookId === book.id
                        ? 'Submitting...'
                        : 'Request to Borrow'}
                    </button>
                  )}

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