import { useEffect, useState } from 'react';
import { ref, onValue, remove } from 'firebase/database';
import { db } from '../firebase';

const LABELS = {
  customerName:  'Customer Name',
  phone:         'Phone',
  orderId:       'Order ID',
  greeting:      'Greeting',
  productName:   'Product Name',
  productDate:   'Product Date',
  place:         'Place',
  altitude:      'Altitude',
  farmerName:    'Farmer Name',
  batchTraceUrl: 'Batch Trace URL',
  quantity:      'Quantity',
  eta:           'ETA',
};

export default function CustomerList({ refreshKey }) {
  const [records, setRecords] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    const unsub = onValue(ref(db, 'customers'), snap => {
      setRecords(snap.val() ?? {});
    });
    return () => unsub();
  }, [refreshKey]);

  async function handleDelete(awb) {
    if (!confirm(`Delete AWB ${awb}?`)) return;
    setDeleting(awb);
    await remove(ref(db, `customers/${awb}`));
    setDeleting(null);
    if (expanded === awb) setExpanded(null);
  }

  if (records === null) return <p className="loading">Loading records…</p>;
  const keys = Object.keys(records);
  if (keys.length === 0) return <p className="loading">No records found. Add one above.</p>;

  return (
    <div className="card">
      <h2>Customer Records ({keys.length})</h2>
      <div className="record-list">
        {keys.map(awb => (
          <div key={awb} className="record">
            <div
              className="record-header"
              onClick={() => setExpanded(expanded === awb ? null : awb)}
            >
              <div>
                <strong>{awb}</strong>
                <span className="sub"> — {records[awb].customerName} · {records[awb].orderId}</span>
              </div>
              <div className="header-actions">
                <span className="chevron">{expanded === awb ? '▲' : '▼'}</span>
                <button
                  className="del-btn"
                  onClick={e => { e.stopPropagation(); handleDelete(awb); }}
                  disabled={deleting === awb}
                >
                  {deleting === awb ? '…' : '✕'}
                </button>
              </div>
            </div>
            {expanded === awb && (
              <div className="record-body">
                {Object.entries(LABELS).map(([key, label]) => (
                  records[awb][key] && (
                    <div key={key} className="field-row">
                      <span className="field-label">{label}</span>
                      <span className="field-value">
                        {key === 'batchTraceUrl'
                          ? <a href={records[awb][key]} target="_blank" rel="noreferrer">{records[awb][key]}</a>
                          : records[awb][key]
                        }
                      </span>
                    </div>
                  )
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
