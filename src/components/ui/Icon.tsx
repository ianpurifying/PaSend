import {
  Sparkles,
  Bot,
  CreditCard,
  CheckCircle2,
  FileText,
  BarChart3,
  Image as ImageIcon,
  Lightbulb,
  ScrollText,
  Send,
  ArrowRight,
  ExternalLink,
  Activity,
  Loader2,
  ChevronDown,
  XCircle,
  AlertCircle,
  LucideIcon
} from "lucide-react";

export type IconName = 
  | "sparkle"
  | "robot"
  | "creditCard"
  | "checkCircle"
  | "error"
  | "warning"
  | "document"
  | "chart"
  | "image"
  | "lightbulb"
  | "scroll"
  | "send"
  | "arrowRight"
  | "externalLink"
  | "pulse"
  | "spinner"
  | "chevronDown";

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

const ICON_MAP: Record<IconName, LucideIcon> = {
  sparkle: Sparkles,
  robot: Bot,
  creditCard: CreditCard,
  checkCircle: CheckCircle2,
  error: XCircle,
  warning: AlertCircle,
  document: FileText,
  chart: BarChart3,
  image: ImageIcon,
  lightbulb: Lightbulb,
  scroll: ScrollText,
  send: Send,
  arrowRight: ArrowRight,
  externalLink: ExternalLink,
  pulse: Activity,
  spinner: Loader2,
  chevronDown: ChevronDown,
};

export default function Icon({ name, size = 20, className = "" }: IconProps) {
  const LucideComponent = ICON_MAP[name];

  if (!LucideComponent) {
    return null;
  }

  return (
    <LucideComponent 
      size={size} 
      className={className} 
      strokeWidth={2}
    />
  );
}
