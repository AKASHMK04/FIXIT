import {
  Wrench,
  Zap,
  Sparkles,
  Cpu,
  Paintbrush,
  Hammer,
  Wind,
  ShieldAlert,
  Briefcase,
} from 'lucide-react';

const ICON_MAP = {
  Plumbing: Wrench,
  'Electrical Services': Zap,
  'Home Cleaning': Sparkles,
  'Appliance Repair': Cpu,
  Painting: Paintbrush,
  Carpentry: Hammer,
  'AC Repair': Wind,
  'Pest Control': ShieldAlert,
};

const CategoryIcon = ({ category, className = 'w-5 h-5' }) => {
  const IconComponent = ICON_MAP[category] || Briefcase;
  return <IconComponent className={className} aria-hidden="true" />;
};

export default CategoryIcon;
