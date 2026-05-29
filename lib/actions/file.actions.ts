"use server";

import { createAdminClient, createSessionClient } from "@/lib/appwrite";
import { InputFile } from "node-appwrite/file";
import { appwriteConfig } from "@/lib/appwrite/config";
import { ID, Models, Permission, Query, Role } from "node-appwrite";
import { constructFileUrl, getFileType, parseStringify } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/actions/user.actions";
import { ROOT_FOLDER_ID } from "@/constants";

const handleError = (
  error: unknown,
  message: string
) => {
  console.log(error, message);
  throw error;
};

/* 
   UPLOAD FILE
*/

export const uploadFile = async ({
  file,
  ownerId,
  accountId,
  path,
  folderId = ROOT_FOLDER_ID,
}: UploadFileProps) => {

  const { storage, databases } =
    await createAdminClient();

  try {

    /* Convert file buffer */
    const inputFile =
      InputFile.fromBuffer(file, file.name);

    /* Upload to Appwrite Storage */
    const bucketFile =
      await storage.createFile(
        appwriteConfig.bucketId,
        ID.unique(),
        inputFile,
        [Permission.read(Role.any())],
      );

    /* Create database document */
    const fileDocument = {
      type: getFileType(bucketFile.name).type,

      name: bucketFile.name,

      url: constructFileUrl(bucketFile.$id),

      extension:
        getFileType(bucketFile.name).extension,

      size: bucketFile.sizeOriginal,

      owner: ownerId,

      accountId,

      users: [],

      bucketFileId: bucketFile.$id,

      folderId,

      isTrashed: false,

      trashedAt: "",
    };

    /* Save file document */
    const newFile =
      await databases.createDocument(
        appwriteConfig.databaseId,

        appwriteConfig.filesCollectionId,

        ID.unique(),

        fileDocument,

        [
          Permission.read(Role.user(accountId)),

          Permission.update(Role.user(accountId)),

          Permission.delete(Role.user(accountId)),
        ],
      );

    revalidatePath(path);

    return parseStringify(newFile);

  } catch (error) {

    handleError(error, "Failed to upload file");
  }
};

/* 
   CREATE QUERIES
*/

const createQueries = (
  currentUser: Models.Document,

  types: string[],

  searchText: string,

  sort: string,

  limit?: number,

  folderId?: string,

  isTrashed?: boolean,
) => {

  if (!currentUser) {

  return [];
}
  const queries = [

    /* Owner OR shared users */
    Query.or([
      Query.equal("owner", [currentUser.$id]),

      Query.contains(
        "users",
        [currentUser.email]
      ),
    ]),
  ];

  /* Filter by file type */
  if (types.length > 0) {
    queries.push(Query.equal("type", types));
  }

  /* Search by file name */
  if (searchText) {
    queries.push(
      Query.contains("name", searchText)
    );
  }

  /* Filter by folder */
  if (folderId) {
    queries.push(
      Query.equal("folderId", folderId)
    );
  }

  /* Trash filter */
  if ( isTrashed === true) {
    queries.push(
      Query.equal("isTrashed", [true])
    );
  } else {
    queries.push(
    Query.equal("isTrashed", [false])
  );
  }

  /* Limit results */
  if (limit) {
    queries.push(Query.limit(limit));
  }

  /* Sorting */
  if (sort) {

    const [sortBy, orderBy] =
      sort.split("-");

    queries.push(

      orderBy === "asc"
        ? Query.orderAsc(sortBy)
        : Query.orderDesc(sortBy)
    );
  }

  return queries;
};

/* 
   GET FILES
*/

export const getFiles = async ({
  types = [],

  searchText = "",

  sort = "$createdAt-desc",

  limit,

  folderId,

  isTrashed,
}: GetFilesProps) => {

  const { databases } =
    await createAdminClient();

  try {

    const currentUser =
      await getCurrentUser();

    if (!currentUser) {
       return parseStringify({
    documents: [],
    total: 0,
  });
    }

    const queries = createQueries(
      currentUser,
      types,
      searchText,
      sort,
      limit,
      folderId,
      isTrashed,
    );

    const files =
      await databases.listDocuments(
        appwriteConfig.databaseId,

        appwriteConfig.filesCollectionId,

        queries,
      );

    return parseStringify(files);

  } catch (error) {

    handleError(error, "Failed to get files");
  }
};

/* 
   MOVE FILE TO FOLDER
 */

export const moveFileToFolder = async ({
  fileId,

  folderId,

  path,
}: MoveFileProps) => {

  const { databases } =
    await createAdminClient();

  try {

    const updatedFile =
      await databases.updateDocument(
        appwriteConfig.databaseId,

        appwriteConfig.filesCollectionId,

        fileId,

        {
          folderId,
        },
      );

    revalidatePath(path);

    return parseStringify(updatedFile);

  } catch (error) {

    handleError(
      error,
      "Failed to move file"
    );
  }
};

/* 
   RENAME FILE
 */

export const renameFile = async ({
  fileId,

  name,

  extension,

  path,
}: RenameFileProps) => {

  const { databases } =
    await createAdminClient();

  try {

    const newName =
      `${name}.${extension}`;

    const updatedFile =
      await databases.updateDocument(
        appwriteConfig.databaseId,

        appwriteConfig.filesCollectionId,

        fileId,

        {
          name: newName,
        },
      );

    revalidatePath(path);

    return parseStringify(updatedFile);

  } catch (error) {

    handleError(
      error,
      "Failed to rename file"
    );
  }
};

/* 
   UPDATE SHARED USERS
 */

export const updateFileUsers = async ({
  fileId,

  emails,

  path,
}: UpdateFileUsersProps) => {

  const { databases } =
    await createAdminClient();

  try {

    const updatedFile =
      await databases.updateDocument(
        appwriteConfig.databaseId,

        appwriteConfig.filesCollectionId,

        fileId,

        {
          users: emails,
        },
      );

    revalidatePath(path);

    return parseStringify(updatedFile);

  } catch (error) {

    handleError(
      error,
      "Failed to update users"
    );
  }
};

/* 
   MOVE FILE TO TRASH
*/

export const deleteFile = async ({
  fileId,

  path,
}: DeleteFileProps) => {

  const { databases } =
    await createAdminClient();

  try {

    const trashedFile =
      await databases.updateDocument(
        appwriteConfig.databaseId,

        appwriteConfig.filesCollectionId,

        fileId,

        {
          isTrashed: true,

          trashedAt:
            new Date().toISOString(),
        },
      );
       console.log(
      "TRASHED FILE:",
      trashedFile
       );

    revalidatePath(path);

    return parseStringify(trashedFile);

  } catch (error) {

    handleError(
      error,
      "Failed to move file to trash"
    );
  }
};

/* 
   RESTORE FILE
*/

export const restoreFile = async ({
  fileId,

  path,
}: RestoreFileProps) => {

  const { databases } =
    await createAdminClient();

  try {

    const restoredFile =
      await databases.updateDocument(
        appwriteConfig.databaseId,

        appwriteConfig.filesCollectionId,

        fileId,

        {
          isTrashed: false,

          trashedAt: "",
        },
      );

    revalidatePath(path);

    return parseStringify(restoredFile);

  } catch (error) {

    handleError(
      error,
      "Failed to restore file"
    );
  }
};

/* 
   PERMANENT DELETE
*/

export const permanentlyDeleteFile =
  async ({
    fileId,

    bucketFileId,

    path,
  }: DeleteFileProps) => {

    const { databases, storage } =
      await createAdminClient();

    try {

      await databases.deleteDocument(
        appwriteConfig.databaseId,

        appwriteConfig.filesCollectionId,

        fileId,
      );
       if (bucketFileId) {
      await storage.deleteFile(
        appwriteConfig.bucketId,

        bucketFileId,
      );
    }
      revalidatePath(path);

      return parseStringify({
        status: "success",
      });

    } catch (error) {

      handleError(
        error,
        "Failed to permanently delete file"
      );
    }
  };

/* 
   TOTAL STORAGE USED
*/

export async function getTotalSpaceUsed() {

  try {

    const { databases } =
      await createSessionClient();

    const currentUser =
      await getCurrentUser();

    if (!currentUser) {
      throw new Error(
        "User is not authenticated."
      );
    }

    const files =
      await databases.listDocuments(
        appwriteConfig.databaseId,

        appwriteConfig.filesCollectionId,

        [
          Query.equal(
            "owner",
            [currentUser.$id]
          ),

          Query.equal(
            "isTrashed",
            [false]
          ),
        ],
      );

    const totalSpace = {
      image: {
        size: 0,
        latestDate: "",
      },

      document: {
        size: 0,
        latestDate: "",
      },

      video: {
        size: 0,
        latestDate: "",
      },

      audio: {
        size: 0,
        latestDate: "",
      },

      other: {
        size: 0,
        latestDate: "",
      },

      used: 0,

      all:
        2 *
        1024 *
        1024 *
        1024,
    };

    files.documents.forEach((file) => {

      const fileType =
        file.type as FileType;

      totalSpace[fileType].size +=
        file.size;

      totalSpace.used += file.size;

      if (
        !totalSpace[fileType]
          .latestDate ||

        new Date(file.$updatedAt) >
        new Date(
          totalSpace[fileType]
            .latestDate
        )
      ) {

        totalSpace[fileType]
          .latestDate =
          file.$updatedAt;
      }
    });

    return parseStringify(totalSpace);

  } catch (error) {

    handleError(
      error,
      "Error calculating total space used"
    );
  }
};
/* 
   CLEANUP TRASH FILES
 */

export const cleanupTrashFiles = async () => {

  const { databases, storage } =
    await createAdminClient();

  try {

    /* Get date 30 days ago */
    const thirtyDaysAgo = new Date();

    thirtyDaysAgo.setDate(
      thirtyDaysAgo.getDate() - 30
    );

    /* Get trashed files */
    const trashedFiles =
      await databases.listDocuments(
        appwriteConfig.databaseId,

        appwriteConfig.filesCollectionId,

        [
          Query.equal("isTrashed", [true]),

          Query.limit(100),
        ],
      );

    /* Loop through files */
    for (const file of trashedFiles.documents) {

      /* Skip if no trashed date */
      if (!file.trashedAt) continue;

      const trashedDate =
        new Date(file.trashedAt);

      /* Delete if older than 30 days */
      if (trashedDate <= thirtyDaysAgo) {

        /* Delete database document */
        await databases.deleteDocument(
          appwriteConfig.databaseId,

          appwriteConfig.filesCollectionId,

          file.$id,
        );

        /* Delete storage file */
        if (file.bucketFileId) {

          await storage.deleteFile(
            appwriteConfig.bucketId,

            file.bucketFileId,
          );
        }
      }
    }

    return parseStringify({
      status: "success",
    });

  } catch (error) {

    handleError(
      error,
      "Failed to cleanup trash"
    );
  }
};
/* 
   GET TRASH FILES
*/

export const getTrashFiles = async ({

  searchText = "",

  sort = "$createdAt-desc",

  limit,

  folderId,

}: Omit<GetFilesProps, "types">) => {

  const { databases } =
    await createAdminClient();

  try {

    const currentUser =
      await getCurrentUser();

    if (!currentUser) {
      throw new Error("User not found");
    }

    /* 
       TRASH QUERIES
     */

    const queries = [

      /* Owner OR shared users */
      Query.or([
        Query.equal(
          "owner",
          [currentUser.$id]
        ),

        Query.contains(
          "users",
          [currentUser.email]
        ),
      ]),

      /* ONLY trashed files */
      Query.equal(
        "isTrashed",
        [true]
      ),
    ];

    /* Search */
    if (searchText) {

      queries.push(
        Query.contains(
          "name",
          searchText
        )
      );
    }

    /* Folder filter */
    if (folderId) {

      queries.push(
        Query.equal(
          "folderId",
          [folderId]
        )
      );
    }

    /* Limit */
    if (limit) {

      queries.push(
        Query.limit(limit)
      );
    }

    /* Sorting */
    if (sort) {

      const [sortBy, orderBy] =
        sort.split("-");

      queries.push(

        orderBy === "asc"
          ? Query.orderAsc(sortBy)
          : Query.orderDesc(sortBy)
      );
    }

    const files =
      await databases.listDocuments(
        appwriteConfig.databaseId,

        appwriteConfig.filesCollectionId,

        queries,
      );

    return parseStringify(files);

  } catch (error) {

    handleError(
      error,
      "Failed to get trash files"
    );
  }
};