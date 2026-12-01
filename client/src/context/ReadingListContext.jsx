import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useRef,
} from 'react';

import { AuthContext } from './AuthContext';

export const ReadingListContext = createContext();

const GUEST_KEY = 'readingList_guest';
const LEGACY_KEY = 'readingList';

function getStoredList(key) {
  try {
    const savedList = localStorage.getItem(key);
    const parsedList = savedList ? JSON.parse(savedList) : [];

    return Array.isArray(parsedList) ? parsedList : [];
  } catch (error) {
    console.error('Could not restore reading list:', error);
    return [];
  }
}

function mergeBooks(...lists) {
  const uniqueBooks = new Map();

  lists.flat().forEach((book) => {
    if (book && book.id !== undefined && book.id !== null) {
      uniqueBooks.set(book.id, book);
    }
  });

  return Array.from(uniqueBooks.values());
}

function getInitialReadingList(authState) {
  const guestList = mergeBooks(
    getStoredList(GUEST_KEY),
    getStoredList(LEGACY_KEY)
  );

  if (authState.isAuthenticated && authState.user?.id) {
    const accountKey = `readingList_user_${authState.user.id}`;
    const accountList = getStoredList(accountKey);
    const mergedList = mergeBooks(accountList, guestList);

    localStorage.setItem(accountKey, JSON.stringify(mergedList));
    localStorage.removeItem(GUEST_KEY);
    localStorage.removeItem(LEGACY_KEY);

    return mergedList;
  }

  return guestList;
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const alreadyExists = state.some(
        (book) => book.id === action.payload.id
      );

      if (alreadyExists) return state;

      return [...state, action.payload];
    }

    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.payload);

    case 'CLEAR_LIST':
      return [];

    case 'SET_LIST':
      return action.payload;

    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const { isAuthenticated, user } = useContext(AuthContext);

  const ownerKey =
    isAuthenticated && user?.id
      ? `user_${user.id}`
      : 'guest';

  const [readingList, dispatch] = useReducer(
    readingListReducer,
    { isAuthenticated, user },
    getInitialReadingList
  );

  const previousOwner = useRef(ownerKey);

  useEffect(() => {
    if (previousOwner.current !== ownerKey) {
      previousOwner.current = ownerKey;

      if (ownerKey === 'guest') {
        const guestList = mergeBooks(
          getStoredList(GUEST_KEY),
          getStoredList(LEGACY_KEY)
        );

        dispatch({
          type: 'SET_LIST',
          payload: guestList,
        });
      } else {
        const accountKey = `readingList_user_${user.id}`;

        const accountList = getStoredList(accountKey);
        const guestList = mergeBooks(
          getStoredList(GUEST_KEY),
          getStoredList(LEGACY_KEY)
        );

        const mergedList = mergeBooks(accountList, guestList);

        localStorage.removeItem(GUEST_KEY);
        localStorage.removeItem(LEGACY_KEY);

        dispatch({
          type: 'SET_LIST',
          payload: mergedList,
        });
      }

      return;
    }

    const storageKey =
      ownerKey === 'guest'
        ? GUEST_KEY
        : `readingList_user_${user.id}`;

    localStorage.setItem(storageKey, JSON.stringify(readingList));

    if (ownerKey === 'guest') {
      localStorage.removeItem(LEGACY_KEY);
    }
  }, [readingList, ownerKey, user?.id]);

  const addBook = (book) => {
    dispatch({ type: 'ADD_BOOK', payload: book });
  };

  const removeBook = (bookId) => {
    dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  };

  const clearList = () => {
    dispatch({ type: 'CLEAR_LIST' });
  };

  return (
    <ReadingListContext.Provider
      value={{ readingList, addBook, removeBook, clearList }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}