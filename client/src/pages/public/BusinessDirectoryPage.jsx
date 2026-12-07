import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { QueueStatusBadge } from '../../components/common/Badge';
import {
  Search,
  MapPin,
  Clock,
  Users,
  Star,
  ChevronRight,
  Filter,
  CheckCircle,
  Scissors,
  Stethoscope,
  Wrench,
  Building2
} from 'lucide-react';

export const BusinessDirectoryPage = () => {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = [
    'All',
    'Salon & Barbershop',
    'Clinic & Healthcare',
    'Repair & Service Center',
    'Government & Public Services'
  ];

  const fetchBusinesses = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (selectedCategory !== 'All') params.category = selectedCategory;

      const res = await api.get('/businesses', { params });
      if (res.data.success) {
        setBusinesses(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch businesses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBusinesses();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, selectedCategory]);

  const getCategoryIcon = (cat) => {
    if (cat.includes('Salon')) return <Scissors size={16} />;
    if (cat.includes('Clinic')) return <Stethoscope size={16} />;
    if (cat.includes('Repair')) return <Wrench size={16} />;
    return <Building2 size={16} />;
  };

  return (
    <div className="page-wrapper">
      <div className="page-header" style={{ marginBottom: '1.75rem' }}>
        <h1 className="page-title">Explore Registered Businesses</h1>
        <p className="page-subtitle">
          Find local service providers, check live waiting times, and claim your digital token before leaving home.
        </p>
      </div>

      {/* Search and Filters Bar */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          marginBottom: '2rem'
        }}
      >
        <div style={{ position: 'relative', width: '100%' }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#94a3b8'
            }}
          />
          <input
            type="text"
            className="form-control"
            placeholder="Search by business name, city, address, or service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              paddingLeft: '2.75rem',
              height: '46px',
              fontSize: '0.95rem',
              boxShadow: 'var(--shadow-sm)'
            }}
          />
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b', marginRight: '0.25rem' }}>
            Category:
          </span>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '0.4rem 0.85rem',
                  borderRadius: '9999px',
                  fontSize: '0.8rem',
                  fontWeight: isSelected ? 700 : 500,
                  backgroundColor: isSelected ? '#0f766e' : '#ffffff',
                  color: isSelected ? '#ffffff' : '#475569',
                  border: isSelected ? '1px solid #0f766e' : '1px solid #e2e8f0',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Business Cards Grid */}
      {loading ? (
        <LoadingSpinner text="Searching active queues..." />
      ) : businesses.length === 0 ? (
        <div
          className="ql-card"
          style={{ textAlign: 'center', padding: '3.5rem 1.5rem', color: '#64748b' }}
        >
          <Building2 size={40} style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>No businesses found</h3>
          <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Try adjusting your search keywords or select 'All' categories.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
            gap: '1.5rem'
          }}
        >
          {businesses.map((biz) => (
            <div
              key={biz._id}
              className="ql-card ql-card-hover"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '1.5rem'
              }}
            >
              <div>
                {/* Header: Category & Status */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.75rem'
                  }}
                >
                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: '#0f766e',
                      backgroundColor: '#f0fdfa',
                      border: '1px solid #ccfbf1',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '4px'
                    }}
                  >
                    {getCategoryIcon(biz.category)}
                    {biz.category}
                  </span>
                  <QueueStatusBadge status={biz.queueStatus} />
                </div>

                {/* Business Name & Rating */}
                <h3
                  style={{
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    color: '#0f172a',
                    marginBottom: '0.35rem'
                  }}
                >
                  {biz.name}
                </h3>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: '#f59e0b', fontSize: '0.85rem', fontWeight: 700 }}>
                    <Star size={14} fill="#f59e0b" color="#f59e0b" />
                    <span>{biz.rating ? biz.rating.toFixed(1) : '5.0'}</span>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    ({biz.ratingCount || 0} reviews)
                  </span>
                  <span style={{ color: '#cbd5e1' }}>•</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: '#64748b' }}>
                    <MapPin size={13} /> {biz.city || 'Downtown'}
                  </span>
                </div>

                <p
                  style={{
                    fontSize: '0.85rem',
                    color: '#64748b',
                    lineHeight: 1.5,
                    marginBottom: '1rem',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}
                >
                  {biz.description || biz.address}
                </p>

                {/* Live Queue Mini-Metrics */}
                <div
                  style={{
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '0.85rem',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.5rem',
                    marginBottom: '1rem'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>WAITING IN LINE</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                      {biz.waitingCount} {biz.waitingCount === 1 ? 'Customer' : 'Customers'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>EST. WAIT TIME</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f766e' }}>
                      {biz.waitingCount === 0 ? 'No wait' : `~${biz.estimatedWaitMinutes} mins`}
                    </div>
                  </div>
                </div>

                {/* Services preview tags */}
                {biz.servicesPreview && biz.servicesPreview.length > 0 && (
                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: '0.725rem', color: '#94a3b8', fontWeight: 600, marginBottom: '0.35rem' }}>
                      POPULAR SERVICES:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {biz.servicesPreview.map((svc) => (
                        <span
                          key={svc._id}
                          style={{
                            fontSize: '0.725rem',
                            backgroundColor: '#ffffff',
                            border: '1px solid #e2e8f0',
                            padding: '0.15rem 0.5rem',
                            borderRadius: '4px',
                            color: '#475569'
                          }}
                        >
                          {svc.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <Link
                to={`/businesses/${biz._id}`}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'space-between' }}
              >
                <span>View Services & Join Queue</span>
                <ChevronRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
