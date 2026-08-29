import { useState } from 'react';
import Modal from '../common/Modal';
import LoadingState from '../common/LoadingState';
import { weatherApi, MOCK_MODE, ApiError } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import './WeatherForm.css';

const todayIso = () => new Date().toISOString().slice(0, 10);

function validate({ Location, StartDate, EndDate }) {
  const errors = {};
  if (!Location.trim()) errors.Location = 'Enter a location.';
  if (!StartDate) errors.StartDate = 'Choose a start date.';
  if (!EndDate) errors.EndDate = 'Choose an end date.';
  if (StartDate && EndDate && EndDate < StartDate) {
    errors.EndDate = 'End date must be on or after the start date.';
  }
  return errors;
}

export default function WeatherForm({ onClose, onCreated }) {
  const toast = useToast();
  const [values, setValues] = useState({ Location: '', StartDate: todayIso(), EndDate: todayIso() });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | saving | success | error
  const [apiError, setApiError] = useState(null);

  const update = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validate(values);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    setStatus('saving');
    setApiError(null);
    try {
      let record;
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 700));
        record = {
          Id: Date.now(),
          ...values,
          Temperature: Math.round((Math.random() * 15 + 22) * 10) / 10,
          CreatedAt: new Date().toISOString(),
        };
      } else {
        record = await weatherApi.createSavedRecord(values);
      }
      setStatus('success');
      toast.success(`Saved weather for ${values.Location}.`);
      onCreated?.(record);
      setTimeout(onClose, 500);
    } catch (err) {
      const e2 = err instanceof ApiError ? err : new ApiError('Something went wrong.', 0, 'server');
      setApiError(e2.message);
      setStatus('error');
    }
  };

  return (
    <Modal title="Check & Save Weather" subtitle="Pull live conditions for a trip and store them for later." onClose={onClose} labelledBy="wx-create-title">
      <form className="wx-wform" onSubmit={handleSubmit} noValidate>
        <div className="wx-wform__field">
          <label htmlFor="wf-location">Location</label>
          <input
            id="wf-location"
            type="text"
            placeholder="e.g. Peshawar"
            value={values.Location}
            onChange={update('Location')}
            aria-invalid={!!errors.Location}
            aria-describedby={errors.Location ? 'wf-location-err' : undefined}
          />
          {errors.Location && <p className="wx-wform__error" id="wf-location-err">{errors.Location}</p>}
        </div>

        <div className="wx-wform__row">
          <div className="wx-wform__field">
            <label htmlFor="wf-start">Start date</label>
            <input
              id="wf-start"
              type="date"
              value={values.StartDate}
              onChange={update('StartDate')}
              aria-invalid={!!errors.StartDate}
            />
            {errors.StartDate && <p className="wx-wform__error">{errors.StartDate}</p>}
          </div>
          <div className="wx-wform__field">
            <label htmlFor="wf-end">End date</label>
            <input
              id="wf-end"
              type="date"
              value={values.EndDate}
              onChange={update('EndDate')}
              aria-invalid={!!errors.EndDate}
            />
            {errors.EndDate && <p className="wx-wform__error">{errors.EndDate}</p>}
          </div>
        </div>

        {status === 'error' && (
          <p className="wx-wform__banner wx-wform__banner--error" role="alert">{apiError}</p>
        )}
        {status === 'success' && (
          <p className="wx-wform__banner wx-wform__banner--success">Saved successfully.</p>
        )}

        <div className="wx-wform__actions">
          <button type="button" className="wx-wform__cancel" onClick={onClose}>Cancel</button>
          <button type="submit" className="wx-wform__submit" disabled={status === 'saving'}>
            {status === 'saving' ? <LoadingState variant="inline" label="Saving…" /> : 'Save weather'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
