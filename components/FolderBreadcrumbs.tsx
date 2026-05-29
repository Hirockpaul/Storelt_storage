import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { Models } from "node-appwrite";

const FolderBreadcrumbs = ({
  breadcrumbs,
}: {
  breadcrumbs: Models.Document[];
}) => {
  return (
    <nav className="folder-breadcrumbs" aria-label="Folder breadcrumbs">
      <Link href="/folders" className="folder-breadcrumb-link">
        <Home className="size-4" />
        <span>My files</span>
      </Link>

      {breadcrumbs.map((folder) => (
        <div className="flex min-w-0 items-center gap-2" key={folder.$id}>
          <ChevronRight className="size-4 shrink-0 text-light-200" />
          <Link
            href={`/folders/${folder.$id}`}
            className="folder-breadcrumb-link min-w-0"
          >
            <span className="truncate">{folder.name}</span>
          </Link>
        </div>
      ))}
    </nav>
  );
};

export default FolderBreadcrumbs;
