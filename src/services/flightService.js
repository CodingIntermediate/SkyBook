// Flight services
import {
  collection, query, where, getDocs, addDoc, doc,
  getDoc, updateDoc, onSnapshot, orderBy, serverTimestamp, Timestamp,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../firebase/config';

export const searchFlights = async ({ origin, destination, date, flightClass }) => {
  // 1. Try Real-Time API (Amadeus via Cloud Functions)
  try {
    const searchFlightsFn = httpsCallable(functions, 'searchFlights');
    // Amadeus needs IATA codes. If user enters "London", this might fail on the API side.
    // For a production app, you'd use a city-to-IATA lookup service.
    const result = await searchFlightsFn({
      originCode: origin?.slice(0, 3).toUpperCase(),
      destinationCode: destination?.slice(0, 3).toUpperCase(),
      departureDate: date || new Date().toISOString().split('T')[0],
      travelClass: flightClass?.toUpperCase() || 'ECONOMY',
    });

    if (result.data && result.data.length > 0) {
      return result.data;
    }
  } catch (err) {
    console.warn('Real-time API search failed or not configured, falling back to mock data:', err.message);
  }

  // 2. Fallback to Local Firestore Mock Data
  const q = query(
    collection(db, 'flights'),
    where('status', '==', 'scheduled'),
  );
  const snap = await getDocs(q);
  let flights = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  if (origin) flights = flights.filter((f) => f.origin.toLowerCase().includes(origin.toLowerCase()) || f.originCode.toLowerCase().includes(origin.toLowerCase()));
  if (destination) flights = flights.filter((f) => f.destination.toLowerCase().includes(destination.toLowerCase()) || f.destinationCode.toLowerCase().includes(destination.toLowerCase()));
  if (flightClass && flightClass !== 'Any') flights = flights.filter((f) => f.class === flightClass);

  return flights;
};

export const getFlightById = async (id) => {
  const snap = await getDoc(doc(db, 'flights', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const getAllFlights = async () => {
  const snap = await getDocs(collection(db, 'flights'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const addFlight = async (data) => {
  return addDoc(collection(db, 'flights'), { ...data, status: 'scheduled', createdAt: serverTimestamp() });
};

export const updateFlight = async (id, data) => {
  return updateDoc(doc(db, 'flights', id), data);
};
