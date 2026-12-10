export const EVENT = {
  name: 'GODOPÉ 2026',
  tagline: 'Soirée dansante du Réveillon',
  dateISO: '2026-12-24T22:00:00Z',
  dateLabel: 'Jeudi 24 décembre 2026',
  timeLabel: '22h00 GMT',
  venue: 'Adakpamé Camara Laye',
  city: 'Lomé, Togo',
  entry: 'Gratuite sur inscription',
};

export const NAV_LINKS = [
  { label: 'Programme', href: '#programme' },
  { label: 'Stands & jeux', href: '#stands' },
  { label: 'Ami mystère', href: '#ami-mystere' },
  { label: 'FAQ', href: '#faq' },
];

export const HERO = {
  badge: 'Entrée gratuite sur inscription',
  title: 'GODOPÉ',
  titleYear: '2026',
  tagline:
    'La soirée dansante du Réveillon à Lomé : DJ, jeux, tombola, photobooth et la révélation de l’Ami mystère.',
  infos: [
    { icon: 'map-pin', label: 'Lieu', value: 'Adakpamé Camara Laye' },
    { icon: 'calendar', label: 'Date', value: '24 déc. 2026' },
    { icon: 'clock', label: 'Ouverture', value: '22:00 GMT' },
    { icon: 'ticket', label: 'Entrée', value: 'Gratuite' },
  ],
  image: '/img/hero.png',
  ctaPrimary: 'S’inscrire gratuitement',
  ctaSecondary: 'Mon espace',
};

export const COUNTDOWN_LABELS = { days: 'jours', hours: 'heures', minutes: 'min', seconds: 'sec' };
export const COUNTDOWN_DONE = 'C’est parti !';

export const PROGRAMME = [
  { time: '22h00', title: 'Ouverture des portes', desc: 'Retrait de votre QR code et premiers verres sur la piste.', confirmed: true },
  { time: '22h15', title: 'DJ sur la piste', desc: 'La nuit commence : sets DJ jusqu’au bout de la nuit.', confirmed: false },
  { time: '23h00', title: 'Tombola', desc: 'Tentez votre chance tout au long de la soirée.', confirmed: false },
  {
    time: '23h20',
    title: 'Révélation de l’Ami mystère',
    desc: 'Sur scène : devinez qui se cache derrière les indices anonymes ?',
    confirmed: true,
    highlight: true,
  },
  { time: '00h30', title: 'Finales babyfoot & PlayStation', desc: 'Les tournois s’achèvent en grande finale sur scène.', confirmed: false },
];

export const STANDS = [
  { icon: 'fork-knife', image: '/img/restauration.jpg', title: 'Restauration', desc: 'Des plats locaux et internationaux pour tenir jusqu’au bout de la nuit.' },
  { icon: 'wine', image: '/img/boissons.jpg', title: 'Boissons', desc: 'Softs et boissons du bar tout au long de la soirée.' },
  { icon: 'soccer-ball', image: '/img/babyfoot.jpg', title: 'Babyfoot', desc: 'Tournois amicaux — les finalistes montent sur scène.' },
  { icon: 'game-controller', image: '/img/playstation.jpg', title: 'PlayStation', desc: 'Tournois ouverts aux inscrits, finale retransmise sur scène.' },
  { icon: 'gift', image: '/img/tombola.jpg', title: 'Tombola', desc: 'Cadeaux à gagner — participez tout au long de la soirée.' },
  { icon: 'camera', image: '/img/photobooth.jpg', title: 'Photobooth', desc: 'Un coin photo pour immortaliser le Réveillon entre amis.' },
];

export const AMI = {
  title: 'L’Ami mystère',
  intro:
    'Un jeu pour toute la soirée : un membre du groupe est tiré au sort et dévoilé en grande pompe sur scène à 23h20.',
  image: '/img/ami-mystere.jpg',
  principleTitle: 'Le principe',
  principle: [
    'Chaque inscrit dépose ses indices anonymes : couleur préférée, boisson favorite, musique, loisirs et idée de cadeau.',
    'Personne ne sait qui est « l’ami » avant la révélation — même les organisateurs ne dévoilent rien avant.',
    'Le cadeau est déposé à l’accueil le jour J, prêt à être remis sur scène.',
  ],
  rulesTitle: 'Les règles',
  rules: [
    'Les indices sont strictement anonymes : ni nom, ni prénom, ni photo.',
    'Le tirage a lieu le 20 décembre ; les indices sont publiés du 21 au 24 décembre.',
    'Inscriptions au jeu closes le 19 décembre à 23h59.',
    'Être majeur (18 ans ou plus) est requis pour participer.',
  ],
  calendarTitle: 'Calendrier du jeu',
  calendar: [
    { date: '19 déc.', label: 'Clôture des inscriptions au jeu' },
    { date: '20 déc.', label: 'Tirage au sort de l’ami mystère' },
    { date: '21 – 24 déc.', label: 'Indices anonymes publiés' },
    { date: '24 déc. · ~23h20', label: 'Révélation sur scène', highlight: true },
  ],
};

export const FORM = {
  title: 'Inscription',
  subtitle: 'Remplissez le formulaire — votre QR code vous sera adressé par e-mail.',
  fields: {
    firstName: { label: 'Prénom', placeholder: 'Afi' },
    lastName: { label: 'Nom', placeholder: 'Mensah' },
    phone: {
      label: 'Téléphone / WhatsApp',
      placeholder: '90 00 00 00',
      hint: 'Avec l’indicatif, ex. 228 90 00 00 00',
    },
    email: { label: 'E-mail', placeholder: 'vous@exemple.com' },
    quartier: { label: 'Quartier', placeholder: 'Ex. Bè, Adidogomé… (facultatif)' },
    ageRange: {
      label: 'Tranche d’âge',
      options: ['18 – 24 ans', '25 – 30 ans', '31 – 40 ans', '41 ans et +'],
    },
    amiMystere: { label: 'Je participe à l’Ami mystère', options: ['Oui', 'Non'] },
    amiDetails: {
      title: 'Vos indices (anonymes)',
      color: { label: 'Couleur préférée', placeholder: 'Ex. rouge, doré…' },
      drink: { label: 'Boisson préférée', placeholder: 'Ex. bissap, coca…' },
      music: { label: 'Musique / ambiance', placeholder: 'Ex. afrobeats, live…' },
      hobbies: { label: 'Loisirs', placeholder: 'Ex. lecture, foot…' },
      giftIdea: { label: 'Idée de cadeau', placeholder: 'Ex. livre, tenue…' },
    },
    tournaments: {
      title: 'Tournois',
      babyfoot: 'Je participe au babyfoot',
      playstation: 'Je participe au PlayStation',
    },
    consent:
      'J’ai 18 ans ou plus et j’accepte que mes informations servent à l’organisation de la soirée.',
  },
  submit: 'Recevoir mon QR',
  submitting: 'Envoi en cours…',
  successTitle: 'Inscription reçue !',
  successText:
    'Votre place est réservée. Votre QR code d’accès vous sera envoyé par e-mail avant le 24 décembre.',
  successHint: 'Pensez à vérifier vos spams.',
};

export const VALIDATION = {
  required: 'Ce champ est obligatoire.',
  firstName: 'Le prénom doit contenir au moins 2 caractères.',
  lastName: 'Le nom doit contenir au moins 2 caractères.',
  phone: 'Numéro invalide. Exemple : 228 90 00 00 00.',
  email: 'Adresse e-mail invalide.',
  consent: 'Vous devez confirmer avoir 18 ans ou plus et accepter l’utilisation de vos informations.',
  amiDetails: 'Complétez au moins vos indices préférés (couleur, boisson, musique).',
};

export const FAQ = [
  {
    q: 'Comment entrer à la soirée ?',
    a: 'L’entrée est gratuite mais uniquement sur inscription. Après avoir rempli le formulaire, vous recevez un QR code par e-mail à présenter à l’accueil le jour J.',
  },
  {
    q: 'À quelle heure ?',
    a: 'Les portes ouvrent à 22h00 GMT le jeudi 24 décembre 2026, à Adakpamé Camara Laye. La révélation de l’Ami mystère a lieu vers 23h20.',
  },
  {
    q: 'Mon inscription est-elle validée ?',
    a: 'Dès l’envoi du formulaire, vous voyez l’écran de confirmation « Inscription reçue ». Votre QR code définitif vous parviendra par e-mail.',
  },
  {
    q: 'Je n’ai pas reçu mon e-mail',
    a: 'Vérifiez vos spams et indésirables, puis contactez l’organisation via le bouton WhatsApp en bas de page.',
  },
  {
    q: 'Le QR code peut-il être partagé ?',
    a: 'Non. Chaque QR code est nominatif et lié à une seule personne. Tout partage peut entraîner le refus d’accès.',
  },
  {
    q: 'Les mineurs sont-ils acceptés ?',
    a: 'Non. La soirée est strictement réservée aux personnes de 18 ans et plus, conformément à la case à cocher obligatoire à l’inscription.',
  },
];

export const CONTACT = {
  label: 'Contacter l’organisation',
  whatsappUrl: 'https://wa.me/22897137971',
};

export const FOOTER = {
  line1: 'SOIRÉE DANSANTE · RÉVEILLON',
  line2: 'GODOPÉ 2026',
  date: 'Jeudi 24 décembre 2026',
  time: '22h00 GMT',
  venue: 'Adakpamé Camara Laye, Lomé',
  entry: 'Entrée gratuite sur inscription',
};
