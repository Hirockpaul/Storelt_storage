"use server";

import { createAdminClient } from "@/lib/appwrite";
import { appwriteConfig } from "@/lib/appwrite/config";
import { getCurrentUser } from "@/lib/actions/user.actions";
import { parseStringify } from "@/lib/utils";
import { ROOT_FOLDER_ID } from "@/constants";
import { ID, Models, Permission, Query, Role } from "node-appwrite";
import { revalidatePath } from "next/cache";

const handleError = (error: unknown, message: string) => {
  console.log(error, message);
  throw error;
};

const folderAccessQuery = (currentUser: Models.Document) =>
  Query.or([
    Query.equal("owner", [currentUser.$id]),
    Query.contains("users", [currentUser.email]),
  ]);

const listChildFolders = async (
  databases: Awaited<ReturnType<typeof createAdminClient>>["databases"],
  parentId: string,
) =>
  databases.listDocuments(
    appwriteConfig.databaseId,
    appwriteConfig.foldersCollectionId,
    [Query.equal("parentId", [parentId]), Query.limit(100)],
  );

const listFolderFiles = async (
  databases: Awaited<ReturnType<typeof createAdminClient>>["databases"],
  folderId: string,
) =>
  databases.listDocuments(
    appwriteConfig.databaseId,
    appwriteConfig.filesCollectionId,
    [Query.equal("folderId", [folderId]), Query.limit(100)],
  );

const updateFolderTreeTrashState = async (
  databases: Awaited<ReturnType<typeof createAdminClient>>["databases"],
  folderId: string,
  isTrashed: boolean,
) => {
  const trashedAt = isTrashed ? new Date().toISOString() : "";

  await databases.updateDocument(
    appwriteConfig.databaseId,
    appwriteConfig.foldersCollectionId,
    folderId,
    { isTrashed, trashedAt },
  );

  const [children, files] = await Promise.all([
    listChildFolders(databases, folderId),
    listFolderFiles(databases, folderId),
  ]);

  await Promise.all([
    ...children.documents.map((child) =>
      updateFolderTreeTrashState(databases, child.$id, isTrashed),
    ),
    ...files.documents.map((file) =>
      databases.updateDocument(
        appwriteConfig.databaseId,
        appwriteConfig.filesCollectionId,
        file.$id,
        { isTrashed, trashedAt },
      ),
    ),
  ]);
};

const deleteFolderTree = async (
  databases: Awaited<ReturnType<typeof createAdminClient>>["databases"],
  storage: Awaited<ReturnType<typeof createAdminClient>>["storage"],
  folderId: string,
) => {
  const [children, files] = await Promise.all([
    listChildFolders(databases, folderId),
    listFolderFiles(databases, folderId),
  ]);

  await Promise.all([
    ...children.documents.map((child) =>
      deleteFolderTree(databases, storage, child.$id),
    ),
    ...files.documents.map(async (file) => {
      await databases.deleteDocument(
        appwriteConfig.databaseId,
        appwriteConfig.filesCollectionId,
        file.$id,
      );

      if (file.bucketFileId) {
        await storage.deleteFile(appwriteConfig.bucketId, file.bucketFileId);
      }
    }),
  ]);

  await databases.deleteDocument(
    appwriteConfig.databaseId,
    appwriteConfig.foldersCollectionId,
    folderId,
  );
};

export const createFolder = async ({
  name,
  ownerId,
  accountId,
  parentId = ROOT_FOLDER_ID,
  color = "brand",
  icon = "folder",
  path,
}: CreateFolderProps) => {
  const { databases } = await createAdminClient();

  try {
    const folder = await databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.foldersCollectionId,
      ID.unique(),
      {
        name,
        parentId,
        owner: ownerId,
        accountId,
        users: [],
        color,
        icon,
        isFavorite: false,
        isTrashed: false,
        trashedAt: "",
      },
      [
        Permission.read(Role.user(accountId)),
        Permission.update(Role.user(accountId)),
        Permission.delete(Role.user(accountId)),
      ],
    );

    revalidatePath(path);
    return parseStringify(folder);
  } catch (error) {
    handleError(error, "Failed to create folder");
  }
};

export const getFolders = async ({
  parentId,
  searchText = "",
  isFavorite,
  isTrashed = false,
}: GetFoldersProps = {}) => {
  const { databases } = await createAdminClient();

  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error("User not found");

    const queries = [
      folderAccessQuery(currentUser),
      Query.equal("isTrashed", [isTrashed]),
      Query.orderAsc("name"),
    ];

    if (parentId) queries.push(Query.equal("parentId", [parentId]));
    if (searchText) queries.push(Query.contains("name", searchText));
    if (typeof isFavorite === "boolean") {
      queries.push(Query.equal("isFavorite", [isFavorite]));
    }

    const folders = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.foldersCollectionId,
      queries,
    );

    return parseStringify(folders);
  } catch (error) {
    handleError(error, "Failed to get folders");
  }
};

export const getFolder = async (folderId: string) => {
  const { databases } = await createAdminClient();

  try {
    const folder = await databases.getDocument(
      appwriteConfig.databaseId,
      appwriteConfig.foldersCollectionId,
      folderId,
    );

    return parseStringify(folder);
  } catch (error) {
    handleError(error, "Failed to get folder");
  }
};

export const getFolderBreadcrumbs = async (folderId?: string) => {
  if (!folderId || folderId === ROOT_FOLDER_ID) return [];

  const breadcrumbs: Models.Document[] = [];
  let currentId = folderId;

  try {
    while (currentId && currentId !== ROOT_FOLDER_ID) {
      const folder = await getFolder(currentId);
      breadcrumbs.unshift(folder);
      currentId = folder.parentId;
    }

    return parseStringify(breadcrumbs);
  } catch (error) {
    handleError(error, "Failed to get folder breadcrumbs");
  }
};

export const renameFolder = async ({
  folderId,
  name,
  path,
}: RenameFolderProps) => {
  const { databases } = await createAdminClient();

  try {
    const folder = await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.foldersCollectionId,
      folderId,
      { name },
    );

    revalidatePath(path);
    return parseStringify(folder);
  } catch (error) {
    handleError(error, "Failed to rename folder");
  }
};

export const moveFolder = async ({
  folderId,
  parentId,
  path,
}: MoveFolderProps) => {
  const { databases } = await createAdminClient();

  try {
    if (folderId === parentId) throw new Error("Folder cannot move into itself");

    const folder = await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.foldersCollectionId,
      folderId,
      { parentId },
    );

    revalidatePath(path);
    return parseStringify(folder);
  } catch (error) {
    handleError(error, "Failed to move folder");
  }
};

export const updateFolderUsers = async ({
  folderId,
  emails,
  path,
}: UpdateFolderUsersProps) => {
  const { databases } = await createAdminClient();

  try {
    const folder = await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.foldersCollectionId,
      folderId,
      { users: emails },
    );

    revalidatePath(path);
    return parseStringify(folder);
  } catch (error) {
    handleError(error, "Failed to update folder sharing");
  }
};

export const updateFolderAppearance = async ({
  folderId,
  color,
  icon,
  path,
}: UpdateFolderAppearanceProps) => {
  const { databases } = await createAdminClient();

  try {
    const folder = await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.foldersCollectionId,
      folderId,
      { color, icon },
    );

    revalidatePath(path);
    return parseStringify(folder);
  } catch (error) {
    handleError(error, "Failed to update folder appearance");
  }
};

export const toggleFolderFavorite = async ({
  folderId,
  path,
}: FolderActionProps) => {
  const { databases } = await createAdminClient();

  try {
    const folder = await getFolder(folderId);
    const updatedFolder = await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.foldersCollectionId,
      folderId,
      { isFavorite: !folder.isFavorite },
    );

    revalidatePath(path);
    return parseStringify(updatedFolder);
  } catch (error) {
    handleError(error, "Failed to update favorite folder");
  }
};

export const trashFolder = async ({ folderId, path }: FolderActionProps) => {
  const { databases } = await createAdminClient();

  try {
    await updateFolderTreeTrashState(databases, folderId, true);

    revalidatePath(path);
    return parseStringify({ status: "success" });
  } catch (error) {
    handleError(error, "Failed to move folder to trash");
  }
};

export const restoreFolder = async ({ folderId, path }: FolderActionProps) => {
  const { databases } = await createAdminClient();

  try {
    await updateFolderTreeTrashState(databases, folderId, false);

    revalidatePath(path);
    return parseStringify({ status: "success" });
  } catch (error) {
    handleError(error, "Failed to restore folder");
  }
};

export const deleteFolderPermanently = async ({
  folderId,
  path,
}: FolderActionProps) => {
  const { databases, storage } = await createAdminClient();

  try {
    await deleteFolderTree(databases, storage, folderId);

    revalidatePath(path);
    return parseStringify({ status: "success" });
  } catch (error) {
    handleError(error, "Failed to delete folder permanently");
  }
};
