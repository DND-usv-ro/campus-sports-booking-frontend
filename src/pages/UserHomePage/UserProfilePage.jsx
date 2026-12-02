import React, { useState } from 'react';
import axios from 'axios';
import './UserProfilePage.css';
import { SportIcon } from '../UserHomePage/UserHomePage';

function UserProfilePage({ currentUser, userBookings = [], onRefreshBookings }) {
  const [cancelingId, setCancelingId] = useState(null);

  const activeBookings = userBookings.filter((b) => b.status === 'Activa');
  const pastOrCanceledBookings = userBookings.filter((b) => b.status !== 'Activa');

  const handleCancelBooking = async (booking) => {
    const id = booking._id || booking.id || booking.bookingId;
    if (!id) return;

    const confirmCancel = window.confirm(
      `Sigur dorești să anulezi rezervarea la ${booking.numeFacilitate} din data ${booking.data} (${booking.intervalOrar})?`
    );
    if (!confirmCancel) return;

    try {
      setCancelingId(id);
      await axios.put(`http://localhost:5000/api/bookings/${id}`, {
        ...booking,
        status: 'Anulata',
      });
      if (onRefreshBookings) {
        await onRefreshBookings();
      }
    } catch (err) {
      console.error('Eroare la anularea rezervării:', err);
      alert('Nu s-a putut anula rezervarea. Verifică conexiunea cu serverul.');
    } finally {
      setCancelingId(null);
    }
  };

  return (
    <div className="profile-page">
      <h1 className="profile-page-title">Profilul meu & Rezervări</h1>

      {/* Card Date Utilizator */}
      <div className="profile-info-card">
        <div className="profile-avatar-large">
          {currentUser?.nume ? currentUser.nume.charAt(0).toUpperCase() : 'U'}
        </div>
        <div className="profile-details">
          <h2>{currentUser.nume}</h2>
          <p>{currentUser.email}</p>
          <div className="profile-badges">
            <span className="role-pill">{currentUser.rol}</span>
            <span className="stats-pill">Rezervări active: {activeBookings.length}</span>
            <span className="stats-pill">Total istoric: {userBookings.length}</span>
          </div>
        </div>
      </div>

      {/* Secțiune Rezervări Active */}
      <section className="bookings-section">
        <h3>Rezervări active ({activeBookings.length})</h3>
        {activeBookings.length === 0 ? (
          <div className="empty-bookings-box">Nu ai nicio rezervare activă în acest moment.</div>
        ) : (
          <div className="bookings-list">
            {activeBookings.map((b, idx) => {
              const bId = b._id || b.id || b.bookingId || idx;
              return (
                <div key={bId} className="booking-item-card active">
                  <div className="booking-item-left">
                    <div className="booking-item-icon">
                      <SportIcon type={b.numeFacilitate} color="#1d4ed8" size={22} />
                    </div>
                    <div>
                      <h4>{b.numeFacilitate}</h4>
                      <p>
                        📅 <strong>{b.data}</strong> • 🕒 <strong>{b.intervalOrar}</strong>
                      </p>
                      <small>📍 {b.locatie}</small>
                    </div>
                  </div>

                  <div className="booking-item-right">
                    <span className="status-tag active">Activă</span>
                    <button
                      className="cancel-booking-btn"
                      disabled={cancelingId === bId}
                      onClick={() => handleCancelBooking(b)}
                    >
                      {cancelingId === bId ? 'Se anulează...' : 'Anulează'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Secțiune Istoric / Anulate */}
      {pastOrCanceledBookings.length > 0 && (
        <section className="bookings-section">
          <h3>Istoric rezervări ({pastOrCanceledBookings.length})</h3>
          <div className="bookings-list">
            {pastOrCanceledBookings.map((b, idx) => (
              <div key={b._id || b.id || idx} className="booking-item-card past">
                <div className="booking-item-left">
                  <div className="booking-item-icon">
                    <SportIcon type={b.numeFacilitate} color="#64748b" size={22} />
                  </div>
                  <div>
                    <h4>{b.numeFacilitate}</h4>
                    <p>
                      📅 {b.data} • 🕒 {b.intervalOrar}
                    </p>
                  </div>
                </div>
                <span className="status-tag canceled">{b.status}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default UserProfilePage;