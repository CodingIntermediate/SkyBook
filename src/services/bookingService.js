import {
  collection, addDoc, doc, updateDoc, getDoc, getDocs,
  query, where, serverTimestamp, onSnapshot, orderBy,
} from 'firebase/firestore';
import { db } from '../firebase/config';

export const createBooking = async (data) => {
  const ref = await addDoc(collection(db, 'bookings'), {
    ...data,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  return ref.id;
};

export const getBookingById = async (id) => {
  const snap = await getDoc(doc(db, 'bookings', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const getUserBookings = async (userId) => {
  const q = query(collection(db, 'bookings'), where('userId', '==', userId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const cancelBooking = async (id) => {
  return updateDoc(doc(db, 'bookings', id), { status: 'cancelled' });
};

export const updateBookingStatus = async (id, status) => {
  return updateDoc(doc(db, 'bookings', id), { status });
};

export const getAllBookings = async () => {
  const snap = await getDocs(collection(db, 'bookings'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const subscribeToUserBookings = (userId, callback) => {
  const q = query(collection(db, 'bookings'), where('userId', '==', userId));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
};
