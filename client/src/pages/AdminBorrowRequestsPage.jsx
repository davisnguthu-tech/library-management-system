import { useCallback, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

function AdminBorrowRequestsPage() {
  const { token } = useContext(AuthContext);

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const API_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:3000';

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.get(
        `${API_URL}/admin/borrow-requests`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setRequests(response.data);
    } catch (err) {
      console.error('Could not load borrow requests:', err);
      setError(
        err.response?.data?.message ||
        'Could not load borrow requests. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [API_URL, token]);

  useEffect(() => {
    if (token) {
      fetchRequests();
    }
  }, [token, fetchRequests]);

  const updateStatus = async (requestId, status) => {
    setUpdatingId(requestId);
    setError('');

    try {
      await axios.patch(
        `${API_URL}/admin/borrow-requests/${requestId}`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await fetchRequests();
    } catch (err) {
      console.error('Could not update borrow request:', err);
      setError(
        err.response?.data?.message ||
        'Could not update the borrow request.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const getActions = (request) => {
    switch (request.status) {
      case 'REQUESTED':
        return (
          <>
            <button
              type="button"
              onClick={() => updateStatus(request.id, 'APPROVED')}
              disabled={updatingId !== null}
            >
              Approve
            </button>

            <button
              type="button"
              className="remove-button"
              onClick={() => updateStatus(request.id, 'CANCELLED')}
              disabled={updatingId !== null}
            >
              Cancel
            </button>
          </>
        );

      case 'APPROVED':
        return (
          <button
            type="button"
            onClick={() => updateStatus(request.id, 'BORROWED')}
            disabled={updatingId !== null}
          >
            Mark as Borrowed
          </button>
        );

      case 'BORROWED':
        return (
          <button
            type="button"
            onClick={() => updateStatus(request.id, 'RETURNED')}
            disabled={updatingId !== null}
          >
            Mark as Returned
          </button>
        );

      default:
        return <span>No actions available</span>;
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Borrow Requests</h1>
        <p>Review and manage book borrowing requests from patrons.</p>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      {loading ? (
        <p>Loading borrow requests...</p>
      ) : requests.length === 0 ? (
        <div className="empty-state">
          <h2>No borrow requests found</h2>
          <p>New patron requests will appear here.</p>
        </div>
      ) : (
        <div className="book-grid">
          {requests.map((request) => (
            <div className="book-card" key={request.id}>
              <div className="book-info">
                <h3>{request.bookTitle}</h3>
                <p>Author: {request.bookAuthor}</p>

                <p>
                  Patron: {request.user?.name || 'Unknown'}
                </p>

                <p>
                  Email: {request.user?.email || 'Not available'}
                </p>

                <p>
                  Request Date:{' '}
                  {new Date(request.requestDate).toLocaleDateString()}
                </p>

                <p>
                  Status: <strong>{request.status}</strong>
                </p>

                {request.dueDate && (
                  <p>
                    Due Date:{' '}
                    {new Date(request.dueDate).toLocaleDateString()}
                  </p>
                )}

                {request.returnDate && (
                  <p>
                    Return Date:{' '}
                    {new Date(request.returnDate).toLocaleDateString()}
                  </p>
                )}

                <p>
                  Fine: Ksh {Number(request.fineAmount).toFixed(2)}
                </p>
              </div>

              <div className="book-actions">
                {updatingId === request.id
                  ? 'Updating...'
                  : getActions(request)}
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={fetchRequests}
        disabled={loading || updatingId !== null}
      >
        Refresh Requests
      </button>
    </div>
  );
}

export default AdminBorrowRequestsPage;