import { useCallback, useEffect, useRef, useState } from 'react';
import { apiRequest, getApiErrorMessage } from '../../api';
import EquipmentImage from './EquipmentImage';
import './MyPenalties.css';

const currencyFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
});

const formatDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Date unavailable';
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat('en-PH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </svg>
);

const LocationIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

function validatePenaltyResponse(data) {
  if (!Array.isArray(data)) throw new Error('The penalties service returned an invalid response. Please retry.');
  return data.map((record) => {
    if (!record || typeof record.penaltyId !== 'string'
      || typeof record.requestId !== 'string'
      || typeof record.reason !== 'string'
      || typeof record.amount !== 'number'
      || typeof record.status !== 'string') {
      throw new Error('The penalties service returned incomplete record details. Please retry.');
    }
    return record;
  });
}

export default function MyPenalties({ token, onBack }) {
  const [records, setRecords] = useState([]);
  const [loadState, setLoadState] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [equipmentByRequestId, setEquipmentByRequestId] = useState({});
  const requestGenerationRef = useRef(0);

  const loadPenalties = useCallback(async () => {
    const generation = ++requestGenerationRef.current;
    if (!token) {
      setRecords([]);
      setEquipmentByRequestId({});
      setLoadError('Your Student session is unavailable. Sign in again to view your penalties.');
      setLoadState('error');
      return;
    }
    setLoadState('loading');
    setLoadError('');
    setEquipmentByRequestId({});
    try {
      const response = await apiRequest('/penalties/my', { token });
      if (generation !== requestGenerationRef.current) return;
      const penalties = validatePenaltyResponse(response);
      setRecords(penalties);
      setLoadState('success');

      if (penalties.length > 0) {
        const [requestsResult, equipmentResult] = await Promise.allSettled([
          apiRequest('/borrowing-requests/my', { token }),
          apiRequest('/equipment', { token }),
        ]);
        if (generation !== requestGenerationRef.current) return;
        if (requestsResult.status === 'fulfilled' && equipmentResult.status === 'fulfilled'
          && Array.isArray(requestsResult.value) && Array.isArray(equipmentResult.value)) {
          const equipmentById = new Map(
            equipmentResult.value
              .filter((item) => item && typeof item.equipmentId === 'string')
              .map((item) => [item.equipmentId, item]),
          );
          const requestsById = new Map(
            requestsResult.value
              .filter((request) => request && typeof request.requestId === 'string')
              .map((request) => [request.requestId, request]),
          );
          const linkedEquipment = {};
          penalties.forEach((penalty) => {
            const request = requestsById.get(penalty.requestId);
            const equipment = request && equipmentById.get(request.equipmentId);
            if (equipment) linkedEquipment[penalty.requestId] = equipment;
          });
          setEquipmentByRequestId(linkedEquipment);
        }
      }
    } catch (error) {
      if (generation !== requestGenerationRef.current) return;
      setRecords([]);
      setLoadError(getApiErrorMessage(error));
      setLoadState('error');
    }
  }, [token]);

  useEffect(() => {
    loadPenalties();
    return () => {
      requestGenerationRef.current += 1;
    };
  }, [loadPenalties]);

  const outstandingAmount = records
    .filter((record) => record.status === 'Unpaid')
    .reduce((sum, record) => sum + record.amount, 0);
  const paidCount = records.filter((record) => record.status === 'Paid').length;
  const unpaidCount = records.filter((record) => record.status === 'Unpaid').length;

  return (
    <section className="my-penalties-view" aria-labelledby="my-penalties-title">
      <header className="my-penalties-header">
        <button type="button" className="my-penalties-back" aria-label="Back to Profile" onClick={onBack}>
          <BackIcon />
        </button>
        <h2 id="my-penalties-title">My Penalties</h2>
      </header>

      {loadState === 'loading' && (
        <p className="my-penalties-message" role="status">Loading your penalty records…</p>
      )}

      {loadState === 'error' && (
        <div className="my-penalties-message is-error" role="alert">
          <p>{loadError}</p>
          {token && <button type="button" className="my-penalties-retry" onClick={loadPenalties}>Retry</button>}
        </div>
      )}

      {loadState === 'success' && records.length === 0 && (
        <section className="my-penalties-card" aria-live="polite">
          <span className="my-penalties-status is-neutral">No penalties assessed</span>
          <h3>No penalty records</h3>
          <p>No penalty assessments are currently recorded for your account.</p>
        </section>
      )}

      {loadState === 'success' && records.length > 0 && (
        <>
          <section className="my-penalties-summary" aria-label="Penalty balance summary">
            <div className="my-penalties-card">
              <span className="my-penalties-label">Outstanding unpaid amount</span>
              <strong>{currencyFormatter.format(outstandingAmount)}</strong>
              <p>{unpaidCount} unpaid · {paidCount} paid</p>
            </div>
          </section>

          <section className="my-penalties-list" aria-label="Penalty history">
            {records.map((record) => {
              const equipment = equipmentByRequestId[record.requestId];
              const statusClass = record.status === 'Paid'
                ? 'is-paid'
                : record.status === 'Unpaid' ? 'is-unpaid' : 'is-neutral';
              return (
                <article className="my-penalties-card" key={record.penaltyId}>
                  <div className="my-penalties-card-main">
                    <EquipmentImage
                      name={equipment?.name || ''}
                      imageUrl={equipment?.imageUrl}
                      className="my-penalties-equipment-image"
                      fallbackClassName="my-penalties-equipment-image my-penalties-equipment-image-fallback"
                    />
                    <div className="my-penalties-card-content">
                      <div className="my-penalties-record-heading">
                        <div className="my-penalties-record-title">
                          <h3>{equipment?.name || 'Equipment details unavailable'}</h3>
                          <span className="my-penalties-request-id">Request {record.requestId}</span>
                        </div>
                        <span className={`my-penalties-status ${statusClass}`}>{record.status}</span>
                      </div>
                      <dl className="my-penalties-fields">
                        <div><dt>Reason</dt><dd>{record.reason}</dd></div>
                        <div><dt>Amount</dt><dd>{currencyFormatter.format(record.amount)}</dd></div>
                        <div><dt>Assessment date</dt><dd>{formatDate(record.assessedDate)}</dd></div>
                        {record.resolvedDate && <div><dt>Resolved date</dt><dd>{formatDate(record.resolvedDate)}</dd></div>}
                      </dl>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}

      {loadState === 'success' && (
        <>
          <aside className="my-penalties-office-contact" aria-label="SSG Office contact">
            <span className="my-penalties-office-icon"><LocationIcon /></span>
            <div>
              <h3>Office Contact</h3>
              <p>For an assessment or clarification, visit the SSG Office, CTU Argao Campus.</p>
            </div>
          </aside>
          <p className="my-penalties-note">Penalty status and assessment details are based on official GearHub records.</p>
        </>
      )}
    </section>
  );
}
