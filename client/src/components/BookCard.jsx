import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ReadingListContext } from '../context/ReadingListContext';

function BookCard({ book }) {
  const { readingList, addBook, removeBook } =
    useContext(ReadingListContext);

  const isInReadingList = readingList.some(
    (item) => item.id === book.id
  );

  const handleReadingListAction = () => {
    if (isInReadingList) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  };

  return (
    <div className="book-card">
      <div className="book-card-content">
        <span className="book-genre">
          {book.genre?.name || 'Uncategorized'}
        </span>

        <h3>{book.title}</h3>

        <p className="book-author">By {book.author}</p>

        <p className="book-description">
          {book.description || 'No description available.'}
        </p>

        <div className="book-card-footer">
          <span className="book-copies">
            {book.totalCopies} copies
          </span>

          <Link to={`/books/${book.id}`} className="details-link">
            View Details →
          </Link>
        </div>

        <button
          type="button"
          onClick={handleReadingListAction}
          className="reading-list-button"
        >
          {isInReadingList
            ? 'Remove from Reading List'
            : 'Add to Reading List'}
        </button>
      </div>
    </div>
  );
}

export default BookCard;