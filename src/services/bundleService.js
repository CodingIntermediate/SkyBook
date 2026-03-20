import { collection, addDoc, doc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

export const createBundle = async ({ userId, flightBookingId, hotelId, carId, totalPrice }) => {
  const ref = await addDoc(collection(db, 'bundles'), {
    userId,
    flightBookingId,
    hotelId: hotelId || null,
    carId: carId || null,
    totalPrice,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  return ref.id;
};

export const getAllBundles = async () => {
  const snap = await getDocs(collection(db, 'bundles'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};
