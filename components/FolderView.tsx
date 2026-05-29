import { Models } from "node-appwrite";
import Card from "@/components/Card";
import FolderBreadcrumbs from "@/components/FolderBreadcrumbs";
import FolderCard from "@/components/FolderCard";
import FolderToolbar from "@/components/FolderToolbar";
import Sort from "@/components/Sort";
import { getFiles } from "@/lib/actions/file.actions";
import {getFolder,getFolderBreadcrumbs,getFolders,} from "@/lib/actions/folder.actions";
import { getCurrentUser } from "@/lib/actions/user.actions";
import { convertFileSize } from "@/lib/utils";
import { ROOT_FOLDER_ID } from "@/constants";

const FolderView = async ({
  folderId = ROOT_FOLDER_ID,
  searchText = "",
  sort = "$createdAt-desc",
}: {
  folderId?: string;
  searchText?: string;
  sort?: string;
}) => {
  const currentUser = await getCurrentUser();
  const [folder, breadcrumbs, folders, files] = await Promise.all([
    folderId === ROOT_FOLDER_ID ? null : getFolder(folderId),
    getFolderBreadcrumbs(folderId),
    getFolders({ parentId: folderId }),
    getFiles({ types: [], searchText, sort, folderId, isTrashed: false }),
  ]);

  const totalSize = files.documents.reduce(
    (total: number, file: Models.Document) => total + file.size,
    0,
  );

  return (
    <div className="page-container">
      <section className="folder-hero">
        <div className="min-w-0">
          <FolderBreadcrumbs breadcrumbs={breadcrumbs || []} />
          <h1 className="h1 mt-3 line-clamp-1">
            {folder?.name || "My folders"}
          </h1>
          <p className="body-2 mt-2 text-light-200">
            {folders.total} folders · {files.total} files ·{" "}
            {convertFileSize(totalSize)}
          </p>
        </div>

        {currentUser && (
          <FolderToolbar
            ownerId={currentUser.$id}
            accountId={currentUser.accountId}
            parentId={folderId}
          />
        )}
      </section>

      <section className="w-full">
        <div className="total-size-section">
          <h2 className="h3 text-light-100">Folders</h2>
          <div className="sort-container">
            <p className="body-1 hidden text-light-200 sm:block">Sort by:</p>
            <Sort />
          </div>
        </div>

        {folders.total > 0 ? (
          <div className="folder-list">
            {folders.documents.map((item: Models.Document) => (
              <FolderCard key={item.$id} folder={item} />
            ))}
          </div>
        ) : (
          <p className="empty-list">No folders here yet</p>
        )}
      </section>

      <section className="w-full">
        <h2 className="h3 mb-5 text-light-100">Files</h2>
        {files.total > 0 ? (
          <section className="file-list">
            {files.documents.map((file: Models.Document) => (
              <Card key={file.$id} file={file} />
            ))}
          </section>
        ) : (
          <p className="empty-list">No files in this folder</p>
        )}
      </section>
    </div>
  );
};

export default FolderView;
