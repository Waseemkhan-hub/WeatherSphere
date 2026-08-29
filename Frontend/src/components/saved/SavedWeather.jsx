import { useEffect, useState } from 'react';
import { weatherApi, MOCK_MODE, ApiError } from '../../services/api';
import { mockSavedRecords } from '../../services/mockData';
import { formatDate, formatDateTime, formatTemp } from '../../utils/format';
import { useToast } from '../../hooks/useToast';
import LoadingState from '../common/LoadingState';
import ErrorState from '../common/ErrorState';
import Modal from '../common/Modal';
import WeatherForm from './WeatherForm';
import EditWeatherModal from './EditWeatherModal';
import './SavedWeather.css';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default function SavedWeather() {
  const toast = useToast();
  const [records, setRecords] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | success | error
  const [errorMsg, setErrorMsg] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [viewRecord, setViewRecord] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const load = async () => {
    setStatus('loading');
    setErrorMsg(null);
    try {
      if (MOCK_MODE) {
        await wait(500);
        setRecords(mockSavedRecords);
      } else {
        const data = await weatherApi.getSavedRecords();
        setRecords(data);
      }
      setStatus('success');
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Something went wrong.', 0, 'server');
      setErrorMsg(e.message);
      setStatus('error');
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      if (MOCK_MODE) {
        await wait(500);
      } else {
        await weatherApi.deleteSavedRecord(id);
      }
      setRecords((rs) => rs.filter((r) => r.Id !== id));
      toast.success('Record deleted.');
    } catch (err) {
      toast.error(err.message || 'Could not delete that record.');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const handleExportCsv = () => {
    if (!MOCK_MODE) {
      window.open(weatherApi.exportCsvUrl(), '_blank');
      return;
    }
    const header = ['Id', 'Location', 'StartDate', 'EndDate', 'Temperature', 'CreatedAt'];
    const rows = records.map((r) => header.map((h) => r[h]).join(','));
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'weathersphere-saved-records.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported.');
  };

  return (
    <section className="wx-saved" id="saved-weather">
      <div className="wx-saved__head">
        <div>
          <h2>Saved Weather</h2>
          <p className="wx-saved__sub">Trips you've checked and stored for later, straight from the database.</p>
        </div>
        <div className="wx-saved__head-actions">
          <button type="button" className="wx-saved__export" onClick={handleExportCsv} disabled={records.length === 0}>
            <span aria-hidden="true">⇩</span>
            <span className="wx-saved__export-label">Export CSV</span>
          </button>
          <button type="button" className="wx-saved__add" onClick={() => setCreateOpen(true)}>
            + Check &amp; Save Weather
          </button>
        </div>
      </div>

      {status === 'loading' && <LoadingState variant="table" />}

      {status === 'error' && (
        <ErrorState kind="server" message={errorMsg} onRetry={load} />
      )}

      {status === 'success' && records.length === 0 && (
        <ErrorState kind="empty" onRetry={() => setCreateOpen(true)} retryLabel="Check & save weather" />
      )}

      {status === 'success' && records.length > 0 && (
        <>
          <div className="wx-saved__table-wrap" role="table" aria-label="Saved weather records">
            <div className="wx-saved__row wx-saved__row--head" role="row">
              <span role="columnheader">Location</span>
              <span role="columnheader">Start</span>
              <span role="columnheader">End</span>
              <span role="columnheader">Temp</span>
              <span role="columnheader">Created</span>
              <span role="columnheader" className="wx-saved__actions-head">Actions</span>
            </div>
            {records.map((r) => (
              <div className="wx-saved__row" role="row" key={r.Id}>
                <span role="cell" className="wx-saved__location">{r.Location}</span>
                <span role="cell">{formatDate(r.StartDate)}</span>
                <span role="cell">{formatDate(r.EndDate)}</span>
                <span role="cell" className="wx-saved__temp">{formatTemp(r.Temperature)}</span>
                <span role="cell" className="wx-saved__created">{formatDateTime(r.CreatedAt)}</span>
                <span role="cell" className="wx-saved__actions">
                  <button type="button" onClick={() => setViewRecord(r)} aria-label={`View ${r.Location}`}>View</button>
                  <button type="button" onClick={() => setEditRecord(r)} aria-label={`Edit ${r.Location}`}>Edit</button>
                  {confirmDeleteId === r.Id ? (
                    <span className="wx-saved__confirm">
                      <button type="button" className="wx-saved__confirm-yes" onClick={() => handleDelete(r.Id)} disabled={deletingId === r.Id}>
                        {deletingId === r.Id ? '…' : 'Confirm'}
                      </button>
                      <button type="button" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                    </span>
                  ) : (
                    <button type="button" className="wx-saved__delete" onClick={() => setConfirmDeleteId(r.Id)} aria-label={`Delete ${r.Location}`}>
                      Delete
                    </button>
                  )}
                </span>
              </div>
            ))}
          </div>

          <ul className="wx-saved__cards">
            {records.map((r) => (
              <li className="wx-saved__card" key={r.Id}>
                <div className="wx-saved__card-top">
                  <p className="wx-saved__card-loc">{r.Location}</p>
                  <span className="wx-saved__temp">{formatTemp(r.Temperature)}</span>
                </div>
                <p className="wx-saved__card-dates">{formatDate(r.StartDate)} — {formatDate(r.EndDate)}</p>
                <p className="wx-saved__card-created">Saved {formatDateTime(r.CreatedAt)}</p>
                <div className="wx-saved__card-actions">
                  <button type="button" onClick={() => setViewRecord(r)}>View</button>
                  <button type="button" onClick={() => setEditRecord(r)}>Edit</button>
                  {confirmDeleteId === r.Id ? (
                    <>
                      <button type="button" className="wx-saved__confirm-yes" onClick={() => handleDelete(r.Id)} disabled={deletingId === r.Id}>
                        {deletingId === r.Id ? '…' : 'Confirm'}
                      </button>
                      <button type="button" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                    </>
                  ) : (
                    <button type="button" className="wx-saved__delete" onClick={() => setConfirmDeleteId(r.Id)}>Delete</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {createOpen && (
        <WeatherForm
          onClose={() => setCreateOpen(false)}
          onCreated={(record) => setRecords((rs) => [record, ...rs])}
        />
      )}

      {editRecord && (
        <EditWeatherModal
          record={editRecord}
          onClose={() => setEditRecord(null)}
          onUpdated={(updated) => setRecords((rs) => rs.map((r) => (r.Id === updated.Id ? updated : r)))}
        />
      )}

      {viewRecord && (
        <Modal title={viewRecord.Location} subtitle="Saved trip weather" onClose={() => setViewRecord(null)} labelledBy="wx-view-title">
          <dl className="wx-saved__view">
            <div><dt>Start date</dt><dd>{formatDate(viewRecord.StartDate)}</dd></div>
            <div><dt>End date</dt><dd>{formatDate(viewRecord.EndDate)}</dd></div>
            <div><dt>Temperature</dt><dd>{formatTemp(viewRecord.Temperature)}</dd></div>
            <div><dt>Saved on</dt><dd>{formatDateTime(viewRecord.CreatedAt)}</dd></div>
            {viewRecord.Latitude && viewRecord.Longitude && (
              <div><dt>Coordinates</dt><dd>{viewRecord.Latitude.toFixed(2)}, {viewRecord.Longitude.toFixed(2)}</dd></div>
            )}
          </dl>
        </Modal>
      )}
    </section>
  );
}
