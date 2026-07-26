import React from 'react';
import * as Lucide from 'lucide-react-native';
import { useTheme } from '../../theme';

/**
 * Centralized icon registry. Screens/components reference a semantic `IconName`
 * rather than importing lucide directly — keeps stroke weight, sizing, and the
 * underlying icon set swappable from one place.
 */
export const iconRegistry = {
  home: Lucide.Home,
  learning: Lucide.BookOpen,
  community: Lucide.Users,
  notifications: Lucide.Bell,
  profile: Lucide.User,

  search: Lucide.Search,
  close: Lucide.X,
  chevronRight: Lucide.ChevronRight,
  chevronLeft: Lucide.ChevronLeft,
  chevronDown: Lucide.ChevronDown,
  chevronUp: Lucide.ChevronUp,
  chevronsRight: Lucide.ChevronsRight,
  arrowLeft: Lucide.ArrowLeft,
  arrowUpRight: Lucide.ArrowUpRight,
  plus: Lucide.Plus,
  plusCircle: Lucide.PlusCircle,
  minus: Lucide.Minus,
  check: Lucide.Check,
  checkCircle: Lucide.CheckCircle2,
  xCircle: Lucide.XCircle,
  moreHorizontal: Lucide.MoreHorizontal,
  moreVertical: Lucide.MoreVertical,
  filter: Lucide.Filter,
  edit: Lucide.Edit3,
  trash: Lucide.Trash2,
  share: Lucide.Share2,
  download: Lucide.Download,
  bookmark: Lucide.Bookmark,
  heart: Lucide.Heart,
  message: Lucide.MessageCircle,
  send: Lucide.Send,
  sendHorizontal: Lucide.SendHorizontal,
  mic: Lucide.Mic,
  handRaise: Lucide.Hand,
  settings: Lucide.Settings,
  logout: Lucide.LogOut,
  lock: Lucide.Lock,
  mail: Lucide.Mail,
  eye: Lucide.Eye,
  eyeOff: Lucide.EyeOff,
  star: Lucide.Star,
  clock: Lucide.Clock,
  calendar: Lucide.Calendar,
  flame: Lucide.Flame,
  award: Lucide.Award,
  trophy: Lucide.Trophy,
  play: Lucide.Play,
  playCircle: Lucide.PlayCircle,
  pause: Lucide.Pause,
  pauseCircle: Lucide.PauseCircle,
  volume: Lucide.Volume2,
  captions: Lucide.Captions,
  replay: Lucide.RotateCcw,
  forward: Lucide.FastForward,
  rewind: Lucide.Rewind,
  fullscreen: Lucide.Maximize,
  pip: Lucide.PictureInPicture2,
  wifiOff: Lucide.WifiOff,
  wifi: Lucide.Wifi,
  alert: Lucide.AlertCircle,
  info: Lucide.Info,
  live: Lucide.Radio,
  speed: Lucide.Gauge,
  camera: Lucide.Camera,
  image: Lucide.Image,
  imagePlus: Lucide.ImagePlus,
  video: Lucide.Video,
  sparkles: Lucide.Sparkles,
  gift: Lucide.Gift,
  shield: Lucide.ShieldCheck,
  globe: Lucide.Globe,
  cloudOff: Lucide.CloudOff,
  retry: Lucide.RefreshCw,
  sliders: Lucide.SlidersHorizontal,
  badgeCheck: Lucide.BadgeCheck,
  graduationCap: Lucide.GraduationCap,
  layers: Lucide.Layers,
  fileText: Lucide.FileText,
  certificate: Lucide.FileBadge2,
  link: Lucide.Link,
  copy: Lucide.Copy,
  thumbsUp: Lucide.ThumbsUp,
  reply: Lucide.CornerDownRight,
  at: Lucide.AtSign,
  hash: Lucide.Hash,
  moon: Lucide.Moon,
  sun: Lucide.Sun,
  system: Lucide.MonitorSmartphone,
  language: Lucide.Languages,
  help: Lucide.HelpCircle,
  grip: Lucide.GripHorizontal,
  dot: Lucide.Circle,
  trending: Lucide.TrendingUp,
  checklist: Lucide.ListChecks,
  smile: Lucide.Smile,
  people: Lucide.Users2,
} as const;

export type IconName = keyof typeof iconRegistry;

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  /** Fill color — used sparingly for filled states (e.g. the double-tap like heart burst). */
  fill?: string;
};

export function Icon({ name, size = 22, color, strokeWidth = 2, fill }: IconProps) {
  const theme = useTheme();
  const Component = iconRegistry[name];
  return <Component size={size} color={color ?? theme.colors.onSurface} strokeWidth={strokeWidth} fill={fill} />;
}
