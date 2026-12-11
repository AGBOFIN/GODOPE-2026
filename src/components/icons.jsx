import {
  MapPin,
  CalendarBlank,
  Clock,
  Ticket,
  ForkKnife,
  Wine,
  SoccerBall,
  GameController,
  Gift,
  Camera,
  List,
  X,
  ArrowRight,
  Plus,
  WhatsappLogo,
  Check,
  ArrowsClockwise,
  MagnifyingGlass,
  Download,
  Envelope,
} from '@phosphor-icons/react';

const MAP = {
  'map-pin': MapPin,
  calendar: CalendarBlank,
  clock: Clock,
  ticket: Ticket,
  'fork-knife': ForkKnife,
  wine: Wine,
  'soccer-ball': SoccerBall,
  'game-controller': GameController,
  gift: Gift,
  camera: Camera,
};

export function Icon({ name, size = 22, weight = 'regular', className = '', ...rest }) {
  const Cmp = MAP[name];
  if (!Cmp) return null;
  return <Cmp size={size} weight={weight} className={className} aria-hidden="true" {...rest} />;
}

export { List, X, ArrowRight, Plus, WhatsappLogo, Check, ArrowsClockwise, MagnifyingGlass, Download, Envelope, Camera };
