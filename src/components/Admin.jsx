import { useState, useEffect, useRef } from 'react';
import { Check, X, Camera, MagnifyingGlass, Download, ArrowsClockwise, Envelope } from './icons.jsx';
import { getCSRFToken } from '../lib/registration.js';

const API_URL = 'https://godope-2026.onrender.com';

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [inscriptions, setInscriptions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [scanError, setScanError] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [csrfToken, setCsrfToken] = useState(null);
  const scanRef = useRef(null);

  useEffect(() => {
    // Vérifier session
    const checkAuth = async () => {
      try {
        const res = await fetch('https://godope-2026.onrender.com/api/admin/stats');
        if (res.ok) {
          setLoggedIn(true);
          loadData();
        }
      } catch (e) {}
      setLoading(false);
    };
    checkAuth();
  }, []);

  const loadData = async () => {
    const token = localStorage.getItem('adminToken');
    const headers = { 
      'X-CSRF-Token': csrfToken,
      'Authorization': `Bearer ${token}`,
    };
    const [insRes, statsRes] = await Promise.all([
      fetch('https://godope-2026.onrender.com/api/admin/inscriptions', { headers }),
      fetch('https://godope-2026.onrender.com/api/admin/stats', { headers }),
    ]);
    if (insRes.ok) setInscriptions(await insRes.json());
    if (statsRes.ok) setStats(await statsRes.json());
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    const res = await fetch('https://godope-2026.onrender.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (data.success) {
      setCsrfToken(data.csrfToken);
      localStorage.setItem('adminToken', data.token);
      setLoggedIn(true);
      loadData();
    } else {
      setLoginError(data.error || 'Erreur connexion');
    }
  };

  const handleLogout = async () => {
    const token = localStorage.getItem('adminToken');
    await fetch('https://godope-2026.onrender.com/api/admin/logout', { 
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    localStorage.removeItem('adminToken');
    setLoggedIn(false);
    setInscriptions([]);
    setStats(null);
  };

  const startScan = async () => {
    setScanError(null);
    setScanResult(null);
    setIsScanning(true);

    if (!scanRef.current) {
      const { Html5Qrcode } = await import('html5-qrcode');
      scanRef.current = new Html5Qrcode('scan-reader');
    }

    try {
      await scanRef.current.start(
        { facingMode: 'environment' },
        { fps: 10 },
        async (decodedText) => {
          await scanRef.current.stop();
          setIsScanning(false);
          await handleScan(decodedText);
        },
        (msg) => {}
      );
    } catch (e) {
      setScanError('Erreur caméra: ' + e.message);
      setIsScanning(false);
    }
  };

  const stopScan = async () => {
    if (scanRef.current) {
      try { await scanRef.current.stop(); } catch (e) {}
    }
    setIsScanning(false);
  };

  const handleManualScan = async () => {
    if (!manualCode.trim()) return;
    await handleScan(manualCode.trim());
  };

  const handleScan = async (code) => {
    const token = localStorage.getItem('adminToken');
    const res = await fetch('https://godope-2026.onrender.com/api/admin/scan', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken,
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ code }),
    });
    const data = await res.json();
    setScanResult(data);
    if (data.success) loadData();
  };

  const handleResendEmail = async (id) => {
    const token = localStorage.getItem('adminToken');
    const res = await fetch('https://godope-2026.onrender.com/api/admin/resend-email', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken,
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ id }),
    });
    if (res.ok) alert('Email renvoyé');
  };

  const handleExport = () => {
    const token = localStorage.getItem('adminToken');
    window.open(`https://godope-2026.onrender.com/api/admin/export?csrf=${csrfToken}&token=${token}`, '_blank');
  };

  const filtered = inscriptions.filter(
    (i) =>
      i.first_name.toLowerCase().includes(search.toLowerCase()) ||
      i.last_name.toLowerCase().includes(search.toLowerCase()) ||
      i.phone.includes(search) ||
      i.email.toLowerCase().includes(search.toLowerCase())
  );

  if (!loggedIn) {
    return (
      <div className="mx-auto max-w-md px-5 py-16">
        <h1 className="text-3xl font-extrabold text-burgundy mb-8">Administration</h1>
        <form onSubmit={handleLogin} className="card p-6">
          <label className="block mb-2 text-sm font-bold text-burgundy">Mot de passe admin</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field mb-4"
            placeholder="•••••••••"
          />
          {loginError && <p className="field-error">{loginError}</p>}
          <button type="submit" className="btn-primary w-full rounded-full px-6 py-3">
            Connexion
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-burgundy">Administration</h1>
          <p className="text-burgundy/60 mt-1">Gestion des inscriptions et scan à l'entrée</p>
        </div>
        <div className="flex gap-3">
          <button onClick={loadData} className="btn-ghost flex items-center gap-2 rounded-full px-4 py-2">
            <ArrowsClockwise size={18} />
            Rafraîchir
          </button>
          <button onClick={handleExport} className="btn-ghost flex items-center gap-2 rounded-full px-4 py-2">
            <Download size={18} />
            Export CSV
          </button>
          <button onClick={handleLogout} className="btn-ghost flex items-center gap-2 rounded-full px-4 py-2">
            <X size={18} />
            Déconnexion
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card p-4 text-center">
            <p className="text-3xl font-extrabold text-crimson">{stats.total}</p>
            <p className="text-sm text-burgundy/60">Inscrits</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-3xl font-extrabold text-green-600">{stats.scanned}</p>
            <p className="text-sm text-burgundy/60">Entrés</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-3xl font-extrabold text-burgundy">{stats.remaining}</p>
            <p className="text-sm text-burgundy/60">Places restantes</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-3xl font-extrabold text-burgundy">{stats.ami}</p>
            <p className="text-sm text-burgundy/60">Ami mystère</p>
          </div>
        </div>
      )}

      {/* Scan */}
      <div className="card p-6 mb-8">
        <h2 className="text-xl font-bold text-burgundy mb-4">Scan QR code à l'entrée</h2>
        <div className="flex flex-wrap gap-3 mb-4">
          {!isScanning ? (
            <button onClick={startScan} className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3">
              <Camera size={20} />
              Caméra
            </button>
          ) : (
            <button onClick={stopScan} className="btn-ghost inline-flex items-center gap-2 rounded-full px-6 py-3">
              <X size={20} />
              Arrêter
            </button>
          )}
          <input
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Code court (6 caractères) ou scan..."
            className="field max-w-xs"
          />
          <button onClick={handleManualScan} className="btn-primary rounded-full px-4 py-3">
            Valider
          </button>
        </div>

        <div id="scan-reader" style={{ display: isScanning ? 'block' : 'none' }} />

        {scanError && <p className="mt-4 text-sm text-red">{scanError}</p>}

        {scanResult && (
          <div
            className={`mt-4 p-6 rounded-xl border-2 ${
              scanResult.status === 'success'
                ? 'bg-green-50 border-green-300'
                : scanResult.status === 'already_used'
                  ? 'bg-red-50 border-red-300'
                  : 'bg-gray-50 border-gray-300'
            }`}
          >
            {scanResult.status === 'success' && (
              <p className="text-2xl font-extrabold text-green-700 mb-2">✓ ENTRÉE VALIDÉE</p>
            )}
            {scanResult.status === 'already_used' && (
              <p className="text-2xl font-extrabold text-red-700 mb-2">✗ DÉJÀ UTILISÉ</p>
            )}
            {scanResult.status === 'unknown' && (
              <p className="text-2xl font-extrabold text-gray-700 mb-2">❌ INCONNU</p>
            )}
            {scanResult.participant && (
              <p className="text-lg font-bold text-burgundy mt-2">
                {scanResult.participant.first_name} {scanResult.participant.last_name}
              </p>
            )}
            {scanResult.status === 'already_used' && scanResult.participant.scanned_at && (
              <p className="text-sm text-red-600 mt-1">
                Premier passage : {new Date(scanResult.participant.scanned_at).toLocaleString('fr-FR')}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Liste */}
      <div className="card overflow-hidden">
        <div className="p-6 pb-0 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-burgundy">Inscriptions ({filtered.length})</h2>
          <div className="flex items-center gap-2">
            <MagnifyingGlass size={18} className="text-burgundy/40" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher..."
              className="field max-w-xs py-2"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-cream-50 border-b border-burgundy/10">
              <tr>
                <th className="px-4 py-3 text-left font-bold text-burgundy">Nom</th>
                <th className="px-4 py-3 text-left font-bold text-burgundy">Téléphone</th>
                <th className="px-4 py-3 text-left font-bold text-burgundy">Email</th>
                <th className="px-4 py-3 text-left font-bold text-burgundy">Code court</th>
                <th className="px-4 py-3 text-left font-bold text-burgundy">Ami mystère</th>
                <th className="px-4 py-3 text-left font-bold text-burgundy">Scanné</th>
                <th className="px-4 py-3 text-left font-bold text-burgundy">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((insc) => (
                <tr key={insc.id} className="border-b border-burgundy/5 hover:bg-cream-50">
                  <td className="px-4 py-3 font-medium text-burgundy">
                    {insc.first_name} {insc.last_name}
                  </td>
                  <td className="px-4 py-3 text-burgundy/70">{insc.phone}</td>
                  <td className="px-4 py-3 text-burgundy/70">{insc.email}</td>
                  <td className="px-4 py-3 font-mono text-burgundy/70">{insc.short_code}</td>
                  <td className="px-4 py-3 text-burgundy/70">{insc.ami_mystere}</td>
                  <td className="px-4 py-3">
                    {insc.scanned ? (
                      <span className="inline-flex items-center gap-1.5 text-green-600 font-bold">
                        <Check size={16} />
                        {new Date(insc.scanned_at).toLocaleTimeString('fr-FR')}
                      </span>
                    ) : (
                      <span className="text-burgundy/40">Non</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleResendEmail(insc.id)}
                      className="text-crimson hover:underline flex items-center gap-1"
                    >
                      <Envelope size={16} />
                      Renvoyer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
