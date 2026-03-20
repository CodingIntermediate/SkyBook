import React, { useState, useEffect } from 'react';
import { Hotel, Car, X, CheckCircle, Sparkles } from 'lucide-react';
import { useBundle } from '../contexts/BundleContext';
import { getHotelsByCity } from '../services/hotelService';
import { getCarsByCity } from '../services/carService';
import { formatCurrency } from '../utils/helpers';

const SmartSuggestModal = ({ onClose }) => {
  const { bundle, setHotel, setCar } = useBundle();
  const [hotels, setHotels] = useState([]);
  const [cars, setCars] = useState([]);
  const [selectedHotel, setSelectedHotelLocal] = useState(null);
  const [selectedCar, setSelectedCarLocal] = useState(null);
  const [loading, setLoading] = useState(true);

  const destination = bundle.flight?.destination || '';

  useEffect(() => {
    const load = async () => {
      const [h, c] = await Promise.all([
        getHotelsByCity(destination),
        getCarsByCity(destination),
      ]);
      setHotels(h.slice(0, 3));
      setCars(c.slice(0, 3));
      setLoading(false);
    };
    load();
  }, [destination]);

  const handleAccept = () => {
    if (selectedHotel) setHotel(selectedHotel);
    if (selectedCar) setCar(selectedCar);
    onClose(true);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box suggest-modal">
        <div className="modal-header">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={20} color="var(--brand-accent)" />
              <span style={{ fontWeight: 800, fontSize: 18, fontFamily: 'Outfit' }}>Smart Travel Bundle</span>
            </div>
            <p className="text-secondary text-sm">
              Your trip to <strong>{destination}</strong> is more than 1 day. Add a hotel and car for the complete experience!
            </p>
          </div>
          <button className="modal-close" onClick={() => onClose(false)}><X size={16} /></button>
        </div>
        <div className="modal-body">
          {loading ? (
            <div className="loading-full" style={{ minHeight: 200 }}><div className="spinner" /></div>
          ) : (
            <>
              {/* Hotels */}
              {hotels.length > 0 && (
                <div className="mb-6">
                  <h3 className="flex items-center gap-2 heading-sm mb-3">
                    <Hotel size={18} color="var(--brand-secondary)" />
                    Hotels in {destination}
                  </h3>
                  <div className="suggest-grid">
                    {hotels.map((h) => (
                      <div
                        key={h.id}
                        className={`suggest-item ${selectedHotel?.id === h.id ? 'selected' : ''}`}
                        onClick={() => setSelectedHotelLocal(selectedHotel?.id === h.id ? null : h)}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span style={{ fontWeight: 700, fontSize: 14 }}>{h.name}</span>
                          {selectedHotel?.id === h.id && <CheckCircle size={16} color="var(--brand-primary)" />}
                        </div>
                        <div className="text-muted text-sm mb-2">⭐ {h.rating} · {h.city}</div>
                        <div style={{ fontWeight: 800, color: 'var(--brand-secondary)' }}>
                          {formatCurrency(h.pricePerNight)}<span className="text-muted" style={{ fontWeight: 400, fontSize: 12 }}>/night</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Cars */}
              {cars.length > 0 && (
                <div className="mb-6">
                  <h3 className="flex items-center gap-2 heading-sm mb-3">
                    <Car size={18} color="var(--brand-secondary)" />
                    Car Rentals in {destination}
                  </h3>
                  <div className="suggest-grid">
                    {cars.map((c) => (
                      <div
                        key={c.id}
                        className={`suggest-item ${selectedCar?.id === c.id ? 'selected' : ''}`}
                        onClick={() => setSelectedCarLocal(selectedCar?.id === c.id ? null : c)}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span style={{ fontWeight: 700, fontSize: 14 }}>{c.make} {c.model}</span>
                          {selectedCar?.id === c.id && <CheckCircle size={16} color="var(--brand-primary)" />}
                        </div>
                        <div className="text-muted text-sm mb-2">🚗 {c.type} · {c.seats} seats</div>
                        <div style={{ fontWeight: 800, color: 'var(--brand-secondary)' }}>
                          {formatCurrency(c.pricePerDay)}<span className="text-muted" style={{ fontWeight: 400, fontSize: 12 }}>/day</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 justify-end">
                <button className="btn btn-ghost" onClick={() => onClose(false)}>Skip for now</button>
                <button className="btn btn-primary btn-lg" onClick={handleAccept}
                  disabled={!selectedHotel && !selectedCar}>
                  <Sparkles size={16} /> Add to Bundle →
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SmartSuggestModal;
