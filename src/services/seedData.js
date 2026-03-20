// Seed sample data into Firestore for development
import { collection, addDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

const SAMPLE_FLIGHTS = [
  { airline: 'SkyWings', flightNo: 'SW101', origin: 'New York', originCode: 'JFK', destination: 'London', destinationCode: 'LHR', departureTime: '2025-04-10T08:00:00', arrivalTime: '2025-04-10T20:00:00', duration: 720, price: 650, class: 'Economy', seats: 150, status: 'scheduled', country: 'UK' },
  { airline: 'SkyWings', flightNo: 'SW102', origin: 'London', originCode: 'LHR', destination: 'New York', destinationCode: 'JFK', departureTime: '2025-04-20T10:00:00', arrivalTime: '2025-04-20T14:00:00', duration: 480, price: 680, class: 'Economy', seats: 150, status: 'scheduled', country: 'US' },
  { airline: 'AirGlobe', flightNo: 'AG205', origin: 'Dubai', originCode: 'DXB', destination: 'Paris', destinationCode: 'CDG', departureTime: '2025-04-11T15:00:00', arrivalTime: '2025-04-11T19:30:00', duration: 390, price: 420, class: 'Economy', seats: 200, status: 'scheduled', country: 'France' },
  { airline: 'AirGlobe', flightNo: 'AG206', origin: 'Paris', originCode: 'CDG', destination: 'Dubai', destinationCode: 'DXB', departureTime: '2025-04-18T09:00:00', arrivalTime: '2025-04-18T17:00:00', duration: 360, price: 400, class: 'Economy', seats: 200, status: 'scheduled', country: 'UAE' },
  { airline: 'PolarAir', flightNo: 'PA310', origin: 'Tokyo', originCode: 'NRT', destination: 'Sydney', destinationCode: 'SYD', departureTime: '2025-04-12T07:00:00', arrivalTime: '2025-04-12T19:00:00', duration: 720, price: 870, class: 'Economy', seats: 180, status: 'scheduled', country: 'Australia' },
  { airline: 'EuroJet', flightNo: 'EJ415', origin: 'Berlin', originCode: 'BER', destination: 'Rome', destinationCode: 'FCO', departureTime: '2025-04-15T06:30:00', arrivalTime: '2025-04-15T09:00:00', duration: 150, price: 180, class: 'Economy', seats: 120, status: 'scheduled', country: 'Italy' },
  { airline: 'SkyWings', flightNo: 'SW201', origin: 'New York', originCode: 'JFK', destination: 'London', destinationCode: 'LHR', departureTime: '2025-04-10T22:00:00', arrivalTime: '2025-04-11T10:00:00', duration: 720, price: 1200, class: 'Business', seats: 40, status: 'scheduled', country: 'UK' },
  { airline: 'AirGlobe', flightNo: 'AG305', origin: 'Mumbai', originCode: 'BOM', destination: 'Singapore', destinationCode: 'SIN', departureTime: '2025-04-14T02:00:00', arrivalTime: '2025-04-14T11:30:00', duration: 330, price: 310, class: 'Economy', seats: 200, status: 'scheduled', country: 'Singapore' },
  { airline: 'TransAtlantic', flightNo: 'TA520', origin: 'Toronto', originCode: 'YYZ', destination: 'Frankfurt', destinationCode: 'FRA', departureTime: '2025-04-16T18:00:00', arrivalTime: '2025-04-17T07:00:00', duration: 480, price: 720, class: 'Economy', seats: 160, status: 'scheduled', country: 'Germany' },
  { airline: 'CityHopper', flightNo: 'CH630', origin: 'Amsterdam', originCode: 'AMS', destination: 'Barcelona', destinationCode: 'BCN', departureTime: '2025-04-13T11:00:00', arrivalTime: '2025-04-13T13:30:00', duration: 150, price: 150, class: 'Economy', seats: 100, status: 'scheduled', country: 'Spain' },
];

const SAMPLE_HOTELS = [
  { name: 'The Grand London', city: 'London', country: 'UK', pricePerNight: 180, rating: 4.5, amenities: ['WiFi', 'Pool', 'Gym', 'Breakfast'], images: [], description: 'Luxury hotel in the heart of London.' },
  { name: 'Paris Lumière', city: 'Paris', country: 'France', pricePerNight: 210, rating: 4.7, amenities: ['WiFi', 'Spa', 'Restaurant', 'Bar'], images: [], description: 'Elegant Parisian hotel near the Eiffel Tower.' },
  { name: 'Sydney Harbour View', city: 'Sydney', country: 'Australia', pricePerNight: 220, rating: 4.6, amenities: ['WiFi', 'Pool', 'Gym', 'Ocean View'], images: [], description: 'Stunning views of the Sydney Opera House.' },
  { name: 'Rome Imperial', city: 'Rome', country: 'Italy', pricePerNight: 170, rating: 4.4, amenities: ['WiFi', 'Restaurant', 'Bar', 'Garden'], images: [], description: 'Steps away from the Colosseum.' },
  { name: 'Dubai Skyline Tower', city: 'Dubai', country: 'UAE', pricePerNight: 300, rating: 4.8, amenities: ['WiFi', 'Pool', 'Spa', 'Concierge', 'Beach'], images: [], description: 'Ultra-luxury stay with Burj Khalifa views.' },
  { name: 'Singapore Gardens Hotel', city: 'Singapore', country: 'Singapore', pricePerNight: 190, rating: 4.5, amenities: ['WiFi', 'Pool', 'Gym', 'Rooftop Bar'], images: [], description: 'Modern hotel near Gardens by the Bay.' },
  { name: 'Frankfurt Business Suites', city: 'Frankfurt', country: 'Germany', pricePerNight: 160, rating: 4.2, amenities: ['WiFi', 'Gym', 'Breakfast', 'Airport Shuttle'], images: [], description: 'Perfect for business travelers.' },
  { name: 'Barcelona Beachfront', city: 'Barcelona', country: 'Spain', pricePerNight: 195, rating: 4.6, amenities: ['WiFi', 'Pool', 'Beach Access', 'Restaurant'], images: [], description: 'Direct access to Barceloneta beach.' },
];

const SAMPLE_CARS = [
  { make: 'Toyota', model: 'Corolla', city: 'London', country: 'UK', pricePerDay: 55, type: 'Economy', available: true, seats: 5, transmission: 'Automatic' },
  { make: 'BMW', model: '5 Series', city: 'London', country: 'UK', pricePerDay: 120, type: 'Luxury', available: true, seats: 5, transmission: 'Automatic' },
  { make: 'Renault', model: 'Megane', city: 'Paris', country: 'France', pricePerDay: 65, type: 'Economy', available: true, seats: 5, transmission: 'Manual' },
  { make: 'Mercedes', model: 'E-Class', city: 'Paris', country: 'France', pricePerDay: 130, type: 'Luxury', available: true, seats: 5, transmission: 'Automatic' },
  { make: 'Volkswagen', model: 'Tiguan', city: 'Sydney', country: 'Australia', pricePerDay: 80, type: 'SUV', available: true, seats: 7, transmission: 'Automatic' },
  { make: 'Fiat', model: '500', city: 'Rome', country: 'Italy', pricePerDay: 45, type: 'Economy', available: true, seats: 4, transmission: 'Manual' },
  { make: 'Lamborghini', model: 'Urus', city: 'Dubai', country: 'UAE', pricePerDay: 400, type: 'Luxury SUV', available: true, seats: 5, transmission: 'Automatic' },
  { make: 'Tesla', model: 'Model 3', city: 'Singapore', country: 'Singapore', pricePerDay: 95, type: 'Electric', available: true, seats: 5, transmission: 'Automatic' },
  { make: 'Ford', model: 'Focus', city: 'Frankfurt', country: 'Germany', pricePerDay: 60, type: 'Economy', available: true, seats: 5, transmission: 'Manual' },
  { make: 'Seat', model: 'Ibiza', city: 'Barcelona', country: 'Spain', pricePerDay: 50, type: 'Economy', available: true, seats: 5, transmission: 'Manual' },
];

export const seedDatabase = async () => {
  try {
    // Check if already seeded
    const flightSnap = await getDocs(collection(db, 'flights'));
    if (!flightSnap.empty) {
      console.log('Database already seeded.');
      return;
    }

    // Seed flights
    for (const flight of SAMPLE_FLIGHTS) {
      await addDoc(collection(db, 'flights'), { ...flight, createdAt: serverTimestamp() });
    }
    // Seed hotels
    for (const hotel of SAMPLE_HOTELS) {
      await addDoc(collection(db, 'hotels'), { ...hotel, createdAt: serverTimestamp() });
    }
    // Seed cars
    for (const car of SAMPLE_CARS) {
      await addDoc(collection(db, 'cars'), { ...car, createdAt: serverTimestamp() });
    }

    console.log('✅ Database seeded successfully!');
  } catch (err) {
    console.error('Seeding error:', err);
  }
};
