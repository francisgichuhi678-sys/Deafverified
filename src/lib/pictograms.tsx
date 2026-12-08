import type { ReactNode } from 'react';
import {
  Hand,
  HelpCircle,
  Coins,
  Smartphone,
  PencilLine,
  MapPin,
  Clock,
  Heart,
  QrCode,
} from 'lucide-react';

const pictograms: Record<string, ReactNode> = {
  hello: <Hand aria-hidden="true" className="h-8 w-8" />,
  'i-need-help': <HelpCircle aria-hidden="true" className="h-8 w-8" />,
  'how-much': <Coins aria-hidden="true" className="h-8 w-8" />,
  'pay-by-mpesa': <Smartphone aria-hidden="true" className="h-8 w-8" />,
  'please-write-it-down': <PencilLine aria-hidden="true" className="h-8 w-8" />,
  'where-is-the-toilet': <MapPin aria-hidden="true" className="h-8 w-8" />,
  'i-am-waiting': <Clock aria-hidden="true" className="h-8 w-8" />,
  'thank-you': <Heart aria-hidden="true" className="h-8 w-8" />,
  qr: <QrCode aria-hidden="true" className="h-24 w-24" />,
};

export function pictogramFor(id: string): ReactNode {
  return pictograms[id] ?? <HelpCircle aria-hidden="true" className="h-8 w-8" />;
}
