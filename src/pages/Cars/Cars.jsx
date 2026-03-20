import React, { useState, useEffect } from 'react';
import { getAllCars } from '../../services/carService';
import { useBundle } from '../../contexts/BundleContext';
import { formatCurrency } from '../../utils/helpers';
import { SlidersHorizontal, Car } from 'lucide-react';
import { toast } from 'react-toastify';

const CAR_EMOJIS = { 'Economy': '🚗', 'Luxury': '🏎️', 'SUV': '🚙', 'Electric': '⚡', 'Luxury SUV': '🛻', 'default': '🚘' };

const Cars = () => {
  const [cars, setCars] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ max: 400, city: '', type: 'All' });
  const { bundle, setCar } = useBundle();

  const CAR_TYPES = ['All', 'Economy', 'Luxury', 'SUV', 'Electric', 'Luxury SUV'];

  useEffect(() => {
    getAllCars().then((c) => { setCars(c); setFiltered(c); setLoading(false); });
  }, []);

  useEffect(() => {
    let f = [...cars].filter((c) => c.available);
    f = f.filter((c) => c.pricePerDay <= filters.max);
    if (filters.city) f = f.filter((c) => c.city.toLowerCase().includes(filters.city.toLowerCase()));
    if (filters.type !== 'All') f = f.filter((c) => c.type === filters.type);
    setFiltered(f);
  }, [filters, cars]);

  const handleSelect = (car) => {
    setCar(car);
    toast.success(`🚗 ${car.make} ${car.model} added to your bundle!`);
  };

  if (loading) return <div className="loading-full"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="heading-lg">Car Rentals</h1>
          <p className="text-secondary">Explore your destination with ease</p>
        </div>
        <span className="badge badge-primary">{filtered.length} cars</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 24 }}>
        {/* Filters */}
        <div className="card" style={{ height: 'fit-content', position: 'sticky', top: 96 }}>
          <h3 className="flex items-center gap-2 heading-sm mb-4"><SlidersHorizontal size={16} />Filters</h3>
          <div className="form-group mb-4">
            <label className="form-label">City</label>
            <input className="form-input" placeholder="Search city..." value={filters.city}
              onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))} />
          </div>
          <div className="form-group mb-4">
            <label className="form-label">Max Price / Day: {formatCurrency(filters.max)}</label>
            <input type="range" min={30} max={400} step={10} value={filters.max}
              onChange={(e) => setFilters((f) => ({ ...f, max: +e.target.value }))}
              style={{ width: '100%', accentColor: 'var(--brand-primary)' }} />
          </div>
          <div className="form-group">
            <label className="form-label">Car Type</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {CAR_TYPES.map((t) => (
                <button key={t} className={`btn btn-sm ${filters.type === t ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ fontSize: 12 }}
                  onClick={() => setFilters((f) => ({ ...f, type: t }))}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="grid-auto">
          {filtered.map((car) => (
            <div key={car.id} className={`car-card ${bundle.car?.id === car.id ? 'selected' : ''}`}>
              <div className="hotel-img" style={{ background: 'linear-gradient(135deg, #1f2937, #374151)' }}>
                <span style={{ fontSize: 56 }}>{CAR_EMOJIS[car.type] || CAR_EMOJIS.default}</span>
              </div>
              <div className="car-body">
                <div className="car-name">{car.make} {car.model}</div>
                <div className="car-info">📍 {car.city} · {car.type} · {car.seats} seats · {car.transmission}</div>
                <div className="flex items-center justify-between mt-3">
                  <div>
                    <span className="car-price">{formatCurrency(car.pricePerDay)}</span>
                    <span className="text-muted text-sm"> /day</span>
                  </div>
                  <button
                    className={`btn btn-sm ${bundle.car?.id === car.id ? 'btn-success' : 'btn-primary'}`}
                    onClick={() => handleSelect(car)}
                  >
                    {bundle.car?.id === car.id ? '✓ Added' : 'Add to Bundle'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Cars;
