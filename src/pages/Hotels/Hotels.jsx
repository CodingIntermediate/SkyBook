import React, { useState, useEffect } from 'react';
import { getAllHotels } from '../../services/hotelService';
import { useBundle } from '../../contexts/BundleContext';
import { formatCurrency } from '../../utils/helpers';
import { SlidersHorizontal, Hotel } from 'lucide-react';
import { toast } from 'react-toastify';

const EMOJIS = { 'UK': '🇬🇧', 'France': '🇫🇷', 'Australia': '🦘', 'Italy': '🇮🇹', 'UAE': '🇦🇪', 'Singapore': '🇸🇬', 'Germany': '🇩🇪', 'Spain': '🇪🇸' };

const Hotels = () => {
  const [hotels, setHotels] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ max: 500, minRating: 0, city: '' });
  const { bundle, setHotel } = useBundle();

  useEffect(() => {
    getAllHotels().then((h) => { setHotels(h); setFiltered(h); setLoading(false); });
  }, []);

  useEffect(() => {
    let f = [...hotels];
    f = f.filter((h) => h.pricePerNight <= filters.max);
    f = f.filter((h) => h.rating >= filters.minRating);
    if (filters.city) f = f.filter((h) => h.city.toLowerCase().includes(filters.city.toLowerCase()));
    setFiltered(f);
  }, [filters, hotels]);

  const handleSelect = (hotel) => {
    setHotel(hotel);
    toast.success(`🏨 ${hotel.name} added to your bundle!`);
  };

  if (loading) return <div className="loading-full"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="heading-lg">Hotels</h1>
          <p className="text-secondary">Find your perfect stay at the destination</p>
        </div>
        <span className="badge badge-primary">{filtered.length} properties</span>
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
            <label className="form-label">Max Price / Night: {formatCurrency(filters.max)}</label>
            <input type="range" min={50} max={500} step={10} value={filters.max}
              onChange={(e) => setFilters((f) => ({ ...f, max: +e.target.value }))}
              style={{ width: '100%', accentColor: 'var(--brand-primary)' }} />
          </div>
          <div className="form-group">
            <label className="form-label">Min Rating: {filters.minRating}⭐</label>
            <input type="range" min={0} max={5} step={0.5} value={filters.minRating}
              onChange={(e) => setFilters((f) => ({ ...f, minRating: +e.target.value }))}
              style={{ width: '100%', accentColor: 'var(--brand-primary)' }} />
          </div>
        </div>

        {/* Grid */}
        <div className="grid-auto">
          {filtered.map((hotel) => (
            <div key={hotel.id} className={`hotel-card ${bundle.hotel?.id === hotel.id ? 'selected' : ''}`}>
              <div className="hotel-img">{EMOJIS[hotel.country] || '🏨'}</div>
              <div className="hotel-body">
                <div className="hotel-name">{hotel.name}</div>
                <div className="hotel-location">📍 {hotel.city}, {hotel.country}</div>
                <div className="flex items-center gap-1 mb-3">
                  <span style={{ color: 'var(--warning)' }}>{'★'.repeat(Math.floor(hotel.rating))}</span>
                  <span className="text-sm text-muted">{hotel.rating}</span>
                </div>
                <div className="flex flex-wrap gap-1 mb-3">
                  {hotel.amenities?.slice(0, 3).map((a) => (
                    <span key={a} className="badge badge-primary" style={{ fontSize: 10 }}>{a}</span>
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="hotel-price">{formatCurrency(hotel.pricePerNight)}</span>
                    <span className="text-muted text-sm"> /night</span>
                  </div>
                  <button
                    className={`btn btn-sm ${bundle.hotel?.id === hotel.id ? 'btn-success' : 'btn-primary'}`}
                    onClick={() => handleSelect(hotel)}
                  >
                    {bundle.hotel?.id === hotel.id ? '✓ Added' : 'Add to Bundle'}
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

export default Hotels;
