import { convertFileSize } from "@/lib/utils";

type StorageWarningLevel = "warning" | "critical" | "full";

interface StorageWarningProps {
  used: number;
  total: number;
}

const getWarning = (percentage: number) => {
  if (percentage >= 100) {
    return {
      level: "full" as StorageWarningLevel,
      title: "Storage full",
      message: "Delete files or free up space before uploading more.",
    };
  }

  if (percentage >= 90) {
    return {
      level: "critical" as StorageWarningLevel,
      title: "Storage almost full",
      message: "You have used over 90% of your available space.",
    };
  }

  if (percentage >= 80) {
    return {
      level: "warning" as StorageWarningLevel,
      title: "Storage is getting full",
      message: "You have used over 80% of your available space.",
    };
  }

  return null;
};

const warningClassNames: Record<StorageWarningLevel, string> = {
  warning: "storage-warning-warning",
  critical: "storage-warning-critical",
  full: "storage-warning-full",
};

const StorageWarning = ({ used, total }: StorageWarningProps) => {
  if (!total) return null;

  const percentage = Math.min(Math.round((used / total) * 100), 100);
  const warning = getWarning(percentage);

  if (!warning) return null;

  return (
    <div className={`storage-warning ${warningClassNames[warning.level]}`}>
      <div>
        <p className="storage-warning-title">{warning.title}</p>
        <p className="storage-warning-message">{warning.message}</p>
      </div>
      <p className="storage-warning-usage">
        {percentage}% used · {convertFileSize(used)} of {convertFileSize(total)}
      </p>
    </div>
  );
};

export default StorageWarning;
