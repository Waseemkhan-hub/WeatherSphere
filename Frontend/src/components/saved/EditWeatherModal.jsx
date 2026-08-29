import { useState } from 'react';
import Modal from '../common/Modal';
import LoadingState from '../common/LoadingState';
import { weatherApi, MOCK_MODE, ApiError } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import './WeatherForm.css';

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

export default function EditWeatherModal({ record, onClose, onUpdated }) {
  const toast = useToast();
  const [values, setValues] = useState({
    Location: record.Location,
    StartDate: record.StartDate,
    EndDate: record.EndDate,
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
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
      let updated;
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 600));
        updated = { ...record, ...values };
      } else {
        updated = await weatherApi.updateSavedRecord(record.Id, values);
      }
      setStatus('success');
      toast.success(`Updated ${values.Location}.`);
      onUpdated?.(updated);
      setTimeout(onClose, 450);
    } catch (err) {
      const e2 = err instanceof ApiError ? err : new ApiError('Something went wrong.', 0, 'server');
      setApiError(e2.message);
      setStatus('error');
    }
  };

  return (
    <Modal title="Edit Saved Weather" subtitle={`Update the details for ${record.Location}.`} onClose={onClose} labelledBy="wx-edit-title">
      <form className="wx-wform" onSubmit={handleSubmit} noValidate>
        <div className="wx-wform__field">
          <label htmlFor="ef-location">Location</label>
          <input
            id="ef-location"
            type="text"
            value={values.Location}
            onChange={update('Location')}
            aria-invalid={!!errors.Location}
          />
          {errors.Location && <p className="wx-wform__error">{errors.Location}</p>}
        </div>

        <div className="wx-wform__row">
          <div className="wx-wform__field">
            <label htmlFor="ef-start">Start date</label>
            <input id="ef-start" type="date" value={values.StartDate} onChange={update('StartDate')} aria-invalid={!!errors.StartDate} />
            {errors.StartDate && <p className="wx-wform__error">{errors.StartDate}</p>}
          </div>
          <div className="wx-wform__field">
            <label htmlFor="ef-end">End date</label>
            <input id="ef-end" type="date" value={values.EndDate} onChange={update('EndDate')} aria-invalid={!!errors.EndDate} />
            {errors.EndDate && <p className="wx-wform__error">{errors.EndDate}</p>}
          </div>
        </div>

        {status === 'error' && <p className="wx-wform__banner wx-wform__banner--error" role="alert">{apiError}</p>}
        {status === 'success' && <p className="wx-wform__banner wx-wform__banner--success">Changes saved.</p>}

        <div className="wx-wform__actions">
          <button type="button" className="wx-wform__cancel" onClick={onClose}>Cancel</button>
          <button type="submit" className="wx-wform__submit" disabled={status === 'saving'}>
            {status === 'saving' ? <LoadingState variant="inline" label="Saving…" /> : 'Save changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
