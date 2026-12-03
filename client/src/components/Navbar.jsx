import { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import { ReadingListContext } from '../context/ReadingListContext';
import { AuthContext } from '../context/AuthContext';

function Navbar() {
  const { readingList } = useContext(ReadingListContext);
  const { isAuthenticated, user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isLibrarian = user?.role === 'LIBRARIAN';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          Library Management System
        </Link>

        <div className="navbar-links">
          <NavLink to="/" end>
            Home
          </NavLink>

          {isAuthenticated ? (
            <>
              {isLibrarian ? (
                <>
                  <NavLink to="/admin/borrow-requests">
                    Borrow Requests
                  </NavLink>

                  <NavLink to="/admin/bookings">
                    Space Bookings
                  </NavLink>
                </>
              ) : (
                <>
                  <NavLink to="/reading-list">
                    My Reading List ({readingList.length})
                  </NavLink>

                  <NavLink to="/space-booking">
                    Book a Space
                  </NavLink>
                </>
              )}

              <span>
                Welcome, {user?.name || 'User'}
              </span>

              <button type="button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/reading-list">
                My Reading List ({readingList.length})
              </NavLink>

              <NavLink to="/login">
                Login
              </NavLink>

              <NavLink to="/register">
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;