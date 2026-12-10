/**
 * Point d'entrée unique pour l'envoi d'inscription.
 * Front-only pour l'instant : simule un appel API et retourne une promesse.
 * Pour brancher un backend, remplacer le corps de cette fonction par un
 * `fetch('/api/inscriptions', { method: 'POST', body: JSON.stringify(payload) })`.
 */
export async function submitRegistration(payload) {
  // Simulation réseau — à remplacer par l'appel API réel.
  await new Promise((resolve) => setTimeout(resolve, 900));
  return { ok: true, payload };
}
