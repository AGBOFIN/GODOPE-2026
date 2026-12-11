import { useState, useEffect, useRef } from 'react';
import { Check, X, Camera, ArrowsClockwise } from './icons.jsx';

export default function Admin() {
  const [inscriptions, setInscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanResult, setScanResult] = useState(null);
  const [scanError, setScanError] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef(null);
  const scanRef = useRef(null);

  // Charger les inscriptions
  useEffect(() => {
    fetch('http://localhost:3001/api/inscriptions')
      .then((r) => r.json())
      .then(setInscriptions)
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  // Scan QR code avec la caméra
  const startScan = async () => {
    setScanError(null);
    setScanResult(null);
    setIsScanning(true);

    if (!scanRef.current) {
      scanRef.current = new (await import('html5-qrcode')).Html5Qrcode('scan-reader');
    }

    try {
      await scanRef.current.start(
        { facingMode: 'environment' },
        { fps: 10 },
        async (decodedText) => {
          // QR code détecté
          await scanRef.current.stop();
          setIsScanning(false);

          const response = await fetch('http://localhost:3001/api/scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ qrCode: decodedText }),
          });
          const data = await response.json();

          if (data.success) {
            setScanResult(data);
            // Rafraîchir la liste
            fetch('http://localhost:3001/api/inscriptions')
              .then((r) => r.json())
              .then(setInscriptions);
          } else {
            setScanError(data.error || 'Erreur scan');
          }
        },
        (errorMessage) => {
          setScanError(errorMessage);
        }
      );
    } catch (e) {
      setScanError('Erreur caméra: ' + e.message);
      setIsScanning(false);
    }
  };

  const stopScan = async () => {
    if (scanRef.current) {
      try {
        await scanRef.current.stop();
      } catch (e) {}
    }
    setIsScanning(false);
  };

  const refreshList = () => {
    setLoading(true);
    fetch('http://localhost:3001/api/inscriptions')
      .then((r) => r.json())
      .then(setIncriptions)
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-burgundy">Administration</h1>
          <p className="text-burgundy/60 mt-1">Gestion des inscriptions et scan à l'entrée</p>
        </div>
        <button
          onClick={refreshList}
          className="btn-ghost flex items-center gap-2 rounded-full px-4 py-2"
        >
          <ArrowsClockwise size={18} />
          Rafraîchir
        </button>
      </div>

      {/* Section Scan */}
      <div className="card p-6 mb-8">
        <h2 className="text-xl font-bold text-burgundy mb-4">Scan QR code à l'entrée</h2>
        {!isScanning ? (
          <button
            onClick={startScan}
            className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3"
          >
            <Camera size={20} />
            Démarrer la caméra
          </button>
        ) : (
          <button
            onClick={stopScan}
            className="btn-ghost inline-flex items-center gap-2 rounded-full px-6 py-3"
          >
            <X size={20} />
            Arrêter
          </button>
        )}

        <div id="scan-reader" className="mt-4" style={{ display: isScanning ? 'block' : 'none' }} />

        {scanError && (
          <p className="mt-4 text-sm text-red">{scanError}</p>
        )}

        {scanResult && (
          <div className="mt-4 p-4 rounded-xl bg-green-50 border border-green-200">
            {scanResult.alreadyScanned ? (
              <p className="font-bold text-green-700">Déjà scanné — Accès déjà validé</p>
            ) : (
              <p className="font-bold text-green-700">✓ Entrée validée</p>
            )}
            <p className="text-sm text-green-800 mt-1">
              {scanResult.participant.first_name} {scanResult.participant.last_name} — {scanResult.participant.qr_code}
            </p>
          </div>
        )}
      </div>

      {/* Liste des inscriptions */}
      <div className="card overflow-hidden">
        <h2 className="text-xl font-bold text-burgundy p-6 pb-0">Inscriptions ({inscriptions.length})</h2>
        {loading ? (
          <p className="p-6 text-burgundy/60">Chargement...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-cream-50 border-b border-burgundy/10">
                <tr>
                  <th className="px-4 py-3 text-left font-bold text-burgundy">Nom</th>
                  <th className="px-4 py-3 text-left font-bold text-burgundy">Email</th>
                  <th className="px-4 py-3 text-left font-bold text-burgundy">Téléphone</th>
                  <th className="px-4 py-3 text-left font-bold text-burgundy">QR Code</th>
                  <th className="px-4 py-3 text-left font-bold text-burgundy">Scanné</th>
                </tr>
              </thead>
              <tbody>
                {inscriptions.map((insc) => (
                  <tr key={insc.id} className="border-b border-burgundy/5 hover:bg-cream-50">
                    <td className="px-4 py-3 font-medium text-burgundy">
                      {insc.first_name} {insc.last_name}
                    </td>
                    <td className="px-4 py-3 text-burgundy/70">{insc.email}</td>
                    <td className="px-4 py-3 text-burgundy/70">{insc.phone}</td>
                    <td className="px-4 py-3 font-mono text-burgundy/70">{insc.qr_code}</td>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
