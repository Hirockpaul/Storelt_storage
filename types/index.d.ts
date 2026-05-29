/* eslint-disable no-unused-vars */

/* =========================================
   FILE TYPES
========================================= */

declare type FileType =
  | "document"
  | "image"
  | "video"
  | "audio"
  | "other";

/* =========================================
   FOLDER COLORS
========================================= */

declare type FolderColor =
  | "brand"
  | "blue"
  | "green"
  | "orange"
  | "pink"
  | "slate";

/* =========================================
   FOLDER ICONS
========================================= */

declare type FolderIcon =
  | "folder"
  | "briefcase"
  | "star"
  | "image";

/* =========================================
   COMMON ACTION TYPE
========================================= */

declare interface ActionType {
  label: string;
  icon: string;
  value: string;
}

/* =========================================
   NEXT SEARCH PARAMS
========================================= */

declare interface SearchParamProps {
  params?: Promise<SegmentParams>;

  searchParams?: Promise<{
    [key: string]:
      | string
      | string[]
      | undefined;
  }>;
}

/* =========================================
   FILE UPLOAD
========================================= */

declare interface UploadFileProps {
  file: File;

  ownerId: string;

  accountId: string;

  path: string;

  folderId?: string;
}

/* =========================================
   GET FILES
========================================= */

declare interface GetFilesProps {
  types: FileType[];

  searchText?: string;

  sort?: string;

  limit?: number;

  folderId?: string;

  isTrashed?: boolean;
}

/* =========================================
   RENAME FILE
========================================= */

declare interface RenameFileProps {
  fileId: string;

  name: string;

  extension: string;

  path: string;
}

/* =========================================
   UPDATE FILE USERS
========================================= */

declare interface UpdateFileUsersProps {
  fileId: string;

  emails: string[];

  path: string;
}

/* =========================================
   DELETE FILE
========================================= */

declare interface DeleteFileProps {
  fileId: string;

  bucketFileId?: string;

  path: string;
}

/* =========================================
   RESTORE FILE
========================================= */

declare interface RestoreFileProps {
  fileId: string;

  path: string;
}

/* =========================================
   MOVE FILE
========================================= */

declare interface MoveFileProps {
  fileId: string;

  folderId: string;

  path: string;
}

/* =========================================
   CREATE FOLDER
========================================= */

declare interface CreateFolderProps {
  name: string;

  ownerId: string;

  accountId: string;

  parentId?: string;

  color?: FolderColor;

  icon?: FolderIcon;

  path: string;
}

/* =========================================
   GET FOLDERS
========================================= */

declare interface GetFoldersProps {
  parentId?: string;

  searchText?: string;

  isFavorite?: boolean;

  isTrashed?: boolean;
}

/* =========================================
   RENAME FOLDER
========================================= */

declare interface RenameFolderProps {
  folderId: string;

  name: string;

  path: string;
}

/* =========================================
   MOVE FOLDER
========================================= */

declare interface MoveFolderProps {
  folderId: string;

  parentId: string;

  path: string;
}

/* =========================================
   UPDATE FOLDER USERS
========================================= */

declare interface UpdateFolderUsersProps {
  folderId: string;

  emails: string[];

  path: string;
}

/* =========================================
   UPDATE FOLDER APPEARANCE
========================================= */

declare interface UpdateFolderAppearanceProps {
  folderId: string;

  color: FolderColor;

  icon: FolderIcon;

  path: string;
}

/* =========================================
   COMMON FOLDER ACTION
========================================= */

declare interface FolderActionProps {
  folderId: string;

  path: string;
}

/* =========================================
   FILE UPLOADER COMPONENT
========================================= */

declare interface FileUploaderProps {
  ownerId: string;

  accountId: string;

  className?: string;

  folderId?: string;
}

/* =========================================
   MOBILE NAVIGATION
========================================= */

declare interface MobileNavigationProps {
  ownerId: string;

  accountId: string;

  fullName: string;

  avatar: string;

  email: string;
}

/* =========================================
   SIDEBAR
========================================= */

declare interface SidebarProps {
  fullName: string;

  avatar: string;

  email: string;
}

/* =========================================
   FILE THUMBNAIL
========================================= */

declare interface ThumbnailProps {
  type: string;

  extension: string;

  url: string;

  className?: string;

  imageClassName?: string;
}

/* =========================================
   SHARE INPUT
========================================= */

declare interface ShareInputProps {
  file: Models.Document;

  onInputChange: (
    e: React.ChangeEvent<HTMLInputElement>
  ) => void;

  onRemove: (email: string) => void;
}