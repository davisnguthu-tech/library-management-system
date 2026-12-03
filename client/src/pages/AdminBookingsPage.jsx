import { useCallback, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

function AdminBookingsPage() {
  const { token } = useContext(AuthContext);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const API_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:3000';

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.get(
        `${API_URL}/admin/bookings`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setBookings(response.data);
    } catch (err) {
      console.error('Could not load bookings:', err);
      setError(
        err.response?.data?.message ||
        'Could not load space bookings. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [API_URL, token]);

  useEffect(() => {
    if (token) {
      fetchBookings();
    }
  }, [token, fetchBookings]);

  const updateBookingStatus = async (bookingId, status) => {
    setUpdatingId(bookingId);
    setError('');

    try {
      await axios.patch(
        `${API_URL}/admin/bookings/${bookingId}`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await fetchBookings();
    } catch (err) {
      console.error('Could not update booking:', err);
      setError(
        err.response?.data?.message ||
        'Could not update the booking.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  const formatTime = (time) => {
    return new Date(time).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getActions = (booking) => {
    if (booking.status === 'PENDING') {
      return (
        <>
          <button
            type="button"
            onClick={() =>
              updateBookingStatus(booking.id, 'CONFIRMED')
            }
            disabled={updatingId !== null}
          >
            Confirm Booking
          </button>

          <button
            type="button"
            className="remove-button"
            onClick={() =>
              updateBookingStatus(booking.id, 'CANCELLED')
            }
            disabled={updatingId !== null}
          >
            Cancel Booking
          </button>
        </>
      );
    }

    if (booking.status === 'CONFIRMED') {
      return (
        <button
          type="button"
          className="remove-button"
          onClick={() =>
            updateBookingStatus(booking.id, 'CANCELLED')
          }
          disabled={updatingId !== null}
        >
          Cancel Booking
        </button>
      );
    }

    return <span>No actions available</span>;
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Space Bookings</h1>
        <p>View and manage study-space bookings made by patrons.</p>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      {loading ? (
        <p>Loading space bookings...</p>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <h2>No bookings found</h2>
          <p>Patron space bookings will appear here.</p>
        </div>
      ) : (
        <div className="book-grid">
          {bookings.map((booking) => (
            <div className="book-card" key={booking.id}>
              <div className="book-info">
                <h3>{booking.space?.name || 'Unknown Space'}</h3>

                <p>
                  Capacity: {booking.space?.capacity ?? 'Not available'}
                </p>

                <p>
                  Patron: {booking.user?.name || 'Unknown'}
                </p>

                <p>
                  Email: {booking.user?.email || 'Not available'}
                </p>

                <p>
                  Booking Date: {formatDate(booking.date)}
                </p>

                <p>
                  Start Time: {formatTime(booking.startTime)}
                </p>

                <p>
                  End Time: {formatTime(booking.endTime)}
                </p>

                <p>
                  Status: <strong>{booking.status}</strong>
                </p>

                <p>
                  Submitted: {formatDate(booking.createdAt)}
                </p>
              </div>

              <div className="book-actions">
                {updatingId === booking.id
                  ? 'Updating...'
                  : getActions(booking)}
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={fetchBookings}
        disabled={loading || updatingId !== null}
      >
        Refresh Bookings
      </button>
    </div>
  );
}

export default AdminBookingsPage;