import { collection, addDoc, serverTimestamp, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/config';

export const createPayment = async ({ bookingId, userId, amount, method = 'card' }) => {
  const ref = await addDoc(collection(db, 'payments'), {
    bookingId,
    userId,
    amount,
    method,
    status: 'completed',
    createdAt: serverTimestamp(),
  });
  return ref.id;
};

export const getUserPayments = async (userId) => {
  const q = query(collection(db, 'payments'), where('userId', '==', userId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getAllPayments = async () => {
  const snap = await getDocs(collection(db, 'payments'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};
