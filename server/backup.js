import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'inscriptions.json');
const backupDir = path.join(__dirname, 'backups');

if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir);

const timestamp = new Date().toISOString().split('T')[0].replace(/-/g, '');
const backupPath = path.join(backupDir, `inscriptions-${timestamp}.json`);

fs.copyFileSync(dbPath, backupPath);
console.log(`Sauvegarde créée : ${backupPath}`);

// Supprimer les sauvegardes de plus de 30 jours
fs.readdirSync(backupDir).forEach((file) => {
  const filePath = path.join(backupDir, file);
  const stat = fs.statSync(filePath);
  const ageDays = (Date.now() - stat.mtimeMs) / (1000 * 60 * 60 * 24);
  if (ageDays > 30) fs.unlinkSync(filePath);
});
