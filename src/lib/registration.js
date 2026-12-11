/**
 * Envoi l'inscription au backend sécurisé.
 */
export async function submitRegistration(payload) {
  const response = await fetch('http://localhost:3001/api/inscriptions', {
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
