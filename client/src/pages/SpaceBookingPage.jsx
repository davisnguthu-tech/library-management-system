import { useState } from 'react';

function SpaceBookingPage() {
  const [formData, setFormData] = useState({
    space: '',
    date: '',
    startTime: '',
    endTime: '',
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });

    setMessage('');
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage('');
    setError('');

    if (formData.endTime <= formData.startTime) {
      setError('End time must be later than start time.');
      return;
    }

    setMessage(
      'Your booking details have been captured successfully. Booking submission will be connected to the backend in a future step.'
    );

    setFormData({
      space: '',
      date: '',
      startTime: '',
      endTime: '',
    });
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
            <label htmlFor="space">Select Space</label>
            <select
              id="space"
              name="space"
              value={formData.space}
              onChange={handleChange}
              required
            >
              <option value="">Choose a space</option>
              <option value="study-room">Study Room</option>
              <option value="meeting-room">Meeting Room</option>
              <option value="computer-lab">Computer Lab</option>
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

          <button type="submit">
            Submit Booking Details
          </button>
        </form>
      </div>
    </div>
  );
}

export default SpaceBookingPage;