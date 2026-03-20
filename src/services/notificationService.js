import { collection, addDoc, query, where, getDocs, updateDoc, doc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

export const createNotification = async ({ userId, message, type = 'info' }) => {
  return addDoc(collection(db, 'notifications'), {
    userId, message, type, read: false, createdAt: serverTimestamp(),
  });
};

export const markNotificationRead = async (id) => {
  return updateDoc(doc(db, 'notifications', id), { read: true });
};

export const subscribeToNotifications = (userId, callback) => {
  const q = query(collection(db, 'notifications'), where('userId', '==', userId));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
};
