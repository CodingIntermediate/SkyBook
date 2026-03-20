import {
  collection, query, where, getDocs, addDoc, doc,
  getDoc, updateDoc, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';

export const getHotelsByCity = async (city) => {
  const snap = await getDocs(collection(db, 'hotels'));
  let hotels = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  if (city) hotels = hotels.filter((h) => h.city.toLowerCase().includes(city.toLowerCase()));
  return hotels;
};

export const getAllHotels = async () => {
  const snap = await getDocs(collection(db, 'hotels'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getHotelById = async (id) => {
  const snap = await getDoc(doc(db, 'hotels', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const addHotel = async (data) => {
  return addDoc(collection(db, 'hotels'), { ...data, createdAt: serverTimestamp() });
};

export const updateHotel = async (id, data) => {
  return updateDoc(doc(db, 'hotels', id), data);
};
