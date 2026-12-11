/**
 * Envoi l'inscription au backend sécurisé.
 */
const API_URL = 'https://godope-2026.onrender.com';

export async function submitRegistration(payload) {
  const response = await fetch(`${API_URL}/api/inscriptions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Erreur lors de l\'inscription');
  }

  return response.json();
}

/**
 * Récupère un token CSRF pour les requêtes admin
 */
export async function getCSRFToken() {
  const response = await fetch(`${API_URL}/api/csrf-token`);
  if (!response.ok) {
    throw new Error('Erreur lors de la récupération du token CSRF');
  }
  const data = await response.json();
  return data.csrfToken;
}
