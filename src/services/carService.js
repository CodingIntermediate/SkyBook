import {
  collection, getDocs, addDoc, doc, getDoc, updateDoc, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';

export const getCarsByCity = async (city) => {
  const snap = await getDocs(collection(db, 'cars'));
  let cars = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  if (city) cars = cars.filter((c) => c.city.toLowerCase().includes(city.toLowerCase()) && c.available);
  return cars;
};

export const getAllCars = async () => {
  const snap = await getDocs(collection(db, 'cars'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getCarById = async (id) => {
  const snap = await getDoc(doc(db, 'cars', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const addCar = async (data) => {
  return addDoc(collection(db, 'cars'), { ...data, available: true, createdAt: serverTimestamp() });
};

export const updateCar = async (id, data) => {
  return updateDoc(doc(db, 'cars', id), data);
};
