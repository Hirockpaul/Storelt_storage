import { Models } from "node-appwrite";

import FolderCard from "@/components/FolderCard";
import Thumbnail from "@/components/Thumbnail";
import FormattedDateTime from "@/components/FormattedDateTime";

import {
  getFolders,
} from "@/lib/actions/folder.actions";

import {
  getTrashFiles,
  restoreFile,
  permanentlyDeleteFile,
} from "@/lib/actions/file.actions";

import {
  TRASH_RESTORE_WINDOW_DAYS,
} from "@/constants";

const Page = async () => {

  /* ================================
     GET TRASHED FOLDERS
  ================================= */

  const folders = await getFolders({
    isTrashed: true,
  });

  /* ================================
     GET TRASHED FILES
  ================================= */

  const trashFiles =
    await getTrashFiles({});

   return (

    <div className="page-container">

      {/* HEADER */}

      <section className="w-full">

        <h1 className="h1">
          Trash
        </h1>

        <p className="body-2 mt-2 text-light-200">

          Restore items within{" "}

          {TRASH_RESTORE_WINDOW_DAYS}

          {" "}days or permanently remove them.

        </p>

      </section>

      {/* ================================
          TRASHED FOLDERS
      ================================= */}

      {folders.total > 0 && (

        <section className="folder-list">

          {folders.documents.map(
            (folder: Models.Document) => (

              <FolderCard
                key={folder.$id}
                folder={folder}
                trashMode
              />
            )
          )}

        </section>
      )}

      {/* ================================
          TRASHED FILES
      ================================= */}

      {trashFiles.documents.length > 0 ? (

        <section className="mt-10">

          <h2 className="h3 text-light-100">

            Trashed Files

          </h2>

          <ul className="mt-6 flex flex-col gap-6">

           {trashFiles.documents.map(
  (file: Models.Document) => (

    <li
      key={file.$id}
      className="
        flex
        w-full
        items-center
        justify-between
        gap-6
        py-3
      "
    >

      {/* FILE INFO */}

      <div
        className="
          flex
          min-w-0
          items-center
          gap-4
        "
      >

        {/* FILE ICON */}

        <div
          className="
            flex
            h-14
            w-14
            shrink-0
            items-center
            justify-center
            rounded-full
            bg-white/10
          "
        >

          <Thumbnail
            type={file.type}
            extension={file.extension}
            url={file.url}
            className="size-8"
          />

        </div>

        {/* FILE DETAILS */}

        <div className="min-w-0">

          <p
            className="
              truncate
              text-base
              font-semibold
              text-light-100
            "
          >

            {file.name}

          </p>

          <FormattedDateTime
            date={file.$createdAt}
            className="
              caption
              text-light-200
            "
          />

        </div>

      </div>

      {/* ACTION BUTTONS */}

      <div
        className="
          flex
          shrink-0
          items-center
          gap-3
        "
      >

        {/* RESTORE */}

        <form
          action={async () => {

            "use server";

            await restoreFile({

              fileId: file.$id,

              path: "/trash",
            });
          }}
        >

          <button
            type="submit"
            className="
              rounded-full
              bg-green 
              px-5
              py-2
              text-sm
              font-medium
              text-white
            "
          >

            Restore

          </button>

        </form>

        {/* REMOVE */}

        <form
          action={async () => {

            "use server";

            await permanentlyDeleteFile({

              fileId: file.$id,

              bucketFileId:
                file.bucketFileId,

              path: "/trash",
            });
          }}
        >

          <button
            type="submit"
            className="
              rounded-full
              bg-red
              px-5
              py-2
              text-sm
              font-medium
              text-
            "
          >

            Remove

          </button>

        </form>

      </div>

    </li>
              )
            )}

          </ul>

        </section>

      ) : (

        folders.total <= 0 && (

          <p className="empty-list">

            Trash is empty

          </p>
        )
      )}

    </div>
  );
};

export default Page;