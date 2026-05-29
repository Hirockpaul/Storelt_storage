import { Models } from "node-appwrite";
import FolderCard from "@/components/FolderCard";
import { getFolders } from "@/lib/actions/folder.actions";

const Page = async () => {
  const folders = await getFolders({ isFavorite: true });

  return (
    <div className="page-container">
      <section className="w-full">
        <h1 className="h1">Favorite folders</h1>
        <p className="body-2 mt-2 text-light-200">
          Quick access to the folders you use most.
        </p>
      </section>

      {folders.total > 0 ? (
        <section className="folder-list">
          {folders.documents.map((folder: Models.Document) => (
            <FolderCard key={folder.$id} folder={folder} />
          ))}
        </section>
      ) : (
        <p className="empty-list">No favorite folders yet</p>
      )}
    </div>
  );
};

export default Page;
