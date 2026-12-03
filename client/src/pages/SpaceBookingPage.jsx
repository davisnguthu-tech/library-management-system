import { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

function SpaceBookingPage() {
  const { token } = useContext(AuthContext);

  const [spaces, setSpaces] = useState([]);
  const [formData, setFormData] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });

  const [loadingSpaces, setLoadingSpaces] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const API_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:3000';

  useEffect(() => {
    const fetchSpaces = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/bookings/spaces`
        );

        setSpaces(response.data);
      } catch (err) {
        console.error('Could not load study spaces:', err);
        setError('Could not load study spaces. Please try again.');
      } finally {
        setLoadingSpaces(false);
      }
    };

    fetchSpaces();
  }, [API_URL]);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });

    setMessage('');
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');

    if (formData.endTime <= formData.startTime) {
      setError('End time must be later than start time.');
      return;
    }

    if (!token) {
      setError('Please log in before submitting a booking.');
      return;
    }

    setSubmitting(true);

    try {
      await axios.post(
        `${API_URL}/bookings`,
        {
          spaceId: Number(formData.spaceId),
          date: formData.date,
          startTime: formData.startTime,
          endTime: formData.endTime,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage('Your booking has been submitted successfully.');

      setFormData({
        spaceId: '',
        date: '',
        startTime: '',
        endTime: '',
      });
    } catch (err) {
      console.error('Booking submission failed:', err);

      if (err.response?.status === 409) {
        setError('This space is already booked for that time. Please choose another time.');
      } else {
        setError(
          err.response?.data?.message ||
          'Booking submission failed. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="form-container">
        <h1>Book a Library Space</h1>
        <p>Select a space and choose your preferred booking time.</p>

        {message && (
          <div className="success-message">{message}</div>
        )}

        {error && (
          <div className="error-message">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="spaceId">Select Space</label>
            <select
              id="spaceId"
              name="spaceId"
              value={formData.spaceId}
              onChange={handleChange}
              required
              disabled={loadingSpaces}
            >
              <option value="">
                {loadingSpaces ? 'Loading spaces...' : 'Choose a space'}
              </option>

              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name} (Capacity: {space.capacity})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date">Booking Date</label>
            <input
              type="date"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              min={new Date().toLocaleDateString('en-CA')}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="startTime">Start Time</label>
            <input
              type="time"
              id="startTime"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="endTime">End Time</label>
            <input
              type="time"
              id="endTime"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting || loadingSpaces || spaces.length === 0}
          >
            {submitting ? 'Submitting...' : 'Submit Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SpaceBookingPage;