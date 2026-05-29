import { BriefcaseBusiness, Folder, ImageIcon, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const colorClasses: Record<FolderColor, string> = {

  brand:
    "bg-violet-500/10 text-violet-500",

  blue:
    "bg-blue-500/10 text-blue-500",

  green:
    "bg-green-500/10 text-green-500",

  orange:
    "bg-orange-500/10 text-orange-500",

  pink:
    "bg-pink-500/10 text-pink-500",

  slate:
    "bg-slate-500/10 text-slate-500",
};
const icons = {
  folder: Folder,
  briefcase: BriefcaseBusiness,
  star: Star,
  image: ImageIcon,
};

const FolderIconBadge = ({
  icon = "folder",
  color = "brand",
  className,
}: {
  icon?: FolderIcon;
  color?: FolderColor;
  className?: string;
}) => {
  const Icon = icons[icon] || Folder;

  return (
    <div className={cn("folder-icon-badge", colorClasses[color], className)}>
      <Icon className="size-6" strokeWidth={2.2} />
    </div>
  );
};

export default FolderIconBadge;
