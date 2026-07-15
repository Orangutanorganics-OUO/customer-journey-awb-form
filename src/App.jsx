import { useState } from 'react';
import CustomerForm from './components/CustomerForm';
import CustomerList from './components/CustomerList';
import './App.css';

export default function App() {
  const [tab, setTab] = useState('form');
  const [refreshKey, setRefreshKey] = useState(0);

  function handleSaved() {
    setRefreshKey(k => k + 1);
  }

  return (
    <div className="app">
      <header>
        <h1>OrangUtan — AWB Customer Data</h1>
        <nav>
          <button
            className={tab === 'form' ? 'active' : ''}
            onClick={() => setTab('form')}
          >
            Add Record
          </button>
          <button
            className={tab === 'list' ? 'active' : ''}
            onClick={() => setTab('list')}
          >
            View Records
          </button>
        </nav>
      </header>
      <main>
        {tab === 'form'
          ? <CustomerForm onSaved={() => { handleSaved(); setTab('list'); }} />
          : <CustomerList refreshKey={refreshKey} />
        }
      </main>
    </div>
  );
}
