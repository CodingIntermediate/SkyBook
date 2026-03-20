import React, { createContext, useContext, useState } from 'react';

const BundleContext = createContext(null);

export const useBundle = () => {
  const ctx = useContext(BundleContext);
  if (!ctx) throw new Error('useBundle must be used within BundleProvider');
  return ctx;
};

export const BundleProvider = ({ children }) => {
  const [bundle, setBundle] = useState({
    flight: null,
    returnFlight: null,
    hotel: null,
    car: null,
    passengers: 1,
    tripType: 'one-way',
    departureDate: '',
    returnDate: '',
  });

  const setFlight = (flight) => setBundle((b) => ({ ...b, flight }));
  const setReturnFlight = (returnFlight) => setBundle((b) => ({ ...b, returnFlight }));
  const setHotel = (hotel) => setBundle((b) => ({ ...b, hotel }));
  const setCar = (car) => setBundle((b) => ({ ...b, car }));
  const clearBundle = () =>
    setBundle({ flight: null, returnFlight: null, hotel: null, car: null, passengers: 1, tripType: 'one-way', departureDate: '', returnDate: '' });

  const setTripMeta = (meta) => setBundle((b) => ({ ...b, ...meta }));

  const getTotalPrice = () => {
    let total = 0;
    if (bundle.flight) total += bundle.flight.price * bundle.passengers;
    if (bundle.returnFlight) total += bundle.returnFlight.price * bundle.passengers;
    if (bundle.hotel) {
      const nights = bundle.returnDate && bundle.departureDate
        ? Math.max(1, Math.ceil(
            (new Date(bundle.returnDate) - new Date(bundle.departureDate)) / (1000 * 60 * 60 * 24)
          ))
        : 1;
      total += bundle.hotel.pricePerNight * nights;
    }
    if (bundle.car) {
      const days = bundle.returnDate && bundle.departureDate
        ? Math.max(1, Math.ceil(
            (new Date(bundle.returnDate) - new Date(bundle.departureDate)) / (1000 * 60 * 60 * 24)
          ))
        : 1;
      total += bundle.car.pricePerDay * days;
    }
    return total;
  };

  return (
    <BundleContext.Provider
      value={{ bundle, setFlight, setReturnFlight, setHotel, setCar, clearBundle, setTripMeta, getTotalPrice }}
    >
      {children}
    </BundleContext.Provider>
  );
};
