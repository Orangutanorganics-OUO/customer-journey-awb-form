import { useState } from 'react';
import { ref, set } from 'firebase/database';
import { db } from '../firebase';

const EMPTY = {
  awb:          '',
  phone:        '',
  customerName: '',
  orderId:      '',
  greeting:     'Namaste',
  productName:  '',
  productDate:  '',
  place:        '',
  altitude:     '',
  farmerName:   '',
  batchTraceUrl:'',
  quantity:     '',
  eta:          '',
};

export default function CustomerForm({ onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState(null); // 'saving' | 'ok' | 'err'
  const [error, setError] = useState('');

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const { awb, ...data } = form;
    if (!awb.trim()) { setError('AWB is required.'); return; }

    setStatus('saving');
    setError('');
    try {
      await set(ref(db, `customers/${awb.trim()}`), data);
      setStatus('ok');
      setForm(EMPTY);
      onSaved?.();
      setTimeout(() => setStatus(null), 3000);
    } catch (err) {
      setError(err.message);
      setStatus('err');
    }
  }

  const fields = [
    { name: 'awb',          label: 'AWB (Tracking Number)', required: true },
    { name: 'customerName', label: 'Customer Name',         required: true },
    { name: 'phone',        label: 'Phone (with country code)' },
    { name: 'orderId',      label: 'Order ID' },
    { name: 'greeting',     label: 'Greeting' },
    { name: 'productName',  label: 'Product Name' },
    { name: 'productDate',  label: 'Product Date (DD/MM/YYYY)' },
    { name: 'place',        label: 'Harvest Place' },
    { name: 'altitude',     label: 'Altitude (in ft)' },
    { name: 'farmerName',   label: 'Farmer Name' },
    { name: 'batchTraceUrl',label: 'Batch Trace URL (batch/OUO_TS_83_41)' },
    { name: 'quantity',     label: 'Quantity' },
    { name: 'eta',          label: 'ETA (DD/MM/YYYY)' },
  ];

  return (
    <form onSubmit={handleSubmit} className="card">
      <h2>Add / Update Customer Record</h2>
      <div className="grid">
        {fields.map(({ name, label, required }) => (
          <label key={name}>
            <span>{label}{required && <span className="req"> *</span>}</span>
            <input
              name={name}
              value={form[name]}
              onChange={handleChange}
              placeholder={label}
              required={required}
            />
          </label>
        ))}
      </div>
      {error && <p className="msg err">{error}</p>}
      {status === 'ok' && <p className="msg ok">Record saved successfully!</p>}
      <button type="submit" disabled={status === 'saving'}>
        {status === 'saving' ? 'Saving…' : 'Save to Firebase'}
      </button>
    </form>
  );
}
