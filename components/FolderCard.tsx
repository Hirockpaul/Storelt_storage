"use client";

import Link from "next/link";
import { useState } from "react";
import { MoreHorizontal, Star } from "lucide-react";
import { Models } from "node-appwrite";
import { usePathname } from "next/navigation";
import FolderIconBadge from "@/components/FolderIconBadge";
import { FormattedDateTime } from "@/components/FormattedDateTime";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {Dialog,DialogContent,DialogFooter,DialogHeader,DialogTitle,} from "@/components/ui/dialog";
import {DropdownMenu,DropdownMenuContent,DropdownMenuItem,DropdownMenuLabel,DropdownMenuSeparator,DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";
import {deleteFolderPermanently,renameFolder,restoreFolder,toggleFolderFavorite,trashFolder,updateFolderUsers,} from "@/lib/actions/folder.actions";
import { moveFileToFolder } from "@/lib/actions/file.actions";
import { cn, getTrashDaysLeft } from "@/lib/utils";
import { TRASH_RESTORE_WINDOW_DAYS } from "@/constants";

type FolderCardAction =
  | "rename"
  | "share"
  | "favorite"
  | "trash"
  | "restore"
  | "delete";

const FolderCard = ({
  folder,
  trashMode = false,
}: {
  folder: Models.Document;
  trashMode?: boolean;
}) => {
  const path = usePathname();
  const [isOver, setIsOver] = useState(false);
  const [action, setAction] = useState<FolderCardAction | null>(null);
  const [name, setName] = useState(folder.name);
  const [emails, setEmails] = useState<string[]>(folder.users || []);
  const [isLoading, setIsLoading] = useState(false);
  const trashDaysLeft = getTrashDaysLeft(
    folder.trashedAt,
    TRASH_RESTORE_WINDOW_DAYS,
  );

  const closeDialog = () => {
    setAction(null);
    setName(folder.name);
    setEmails(folder.users || []);
  };

  const handleDrop = async (event: React.DragEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsOver(false);

    const fileId = event.dataTransfer.getData("application/storeit-file-id");
    if (!fileId || trashMode) return;

    await moveFileToFolder({ fileId, folderId: folder.$id, path });
  };

  const handleAction = async () => {
    if (!action) return;

    setIsLoading(true);

    const actions = {
      rename: () => renameFolder({ folderId: folder.$id, name, path }),
      share: () =>
        updateFolderUsers({ folderId: folder.$id, emails, path }),
      favorite: () => toggleFolderFavorite({ folderId: folder.$id, path }),
      trash: () => trashFolder({ folderId: folder.$id, path }),
      restore: () => restoreFolder({ folderId: folder.$id, path }),
      delete: () => deleteFolderPermanently({ folderId: folder.$id, path }),
    };

    const result = await actions[action]();
    setIsLoading(false);

    if (result) closeDialog();
  };

  const openAction = (nextAction: FolderCardAction) => {
    if (nextAction === "favorite") {
      toggleFolderFavorite({ folderId: folder.$id, path });
      return;
    }

    setAction(nextAction);
  };

  return (
    <Link
      href={trashMode ? "/trash" : `/folders/${folder.$id}`}
      className={cn("folder-card", isOver && "folder-card-over")}
      draggable={false}
      onDragOver={(event) => {
        event.preventDefault();
        if (!trashMode) setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={handleDrop}
    >
      <div className="flex items-start justify-between gap-3">
        <FolderIconBadge icon={folder.icon} color={folder.color} />

        <div className="flex items-center gap-1">
          {folder.isFavorite && (
            <Star className="size-4 fill-orange text-orange" />
          )}
          <DropdownMenu>
            <DropdownMenuTrigger
              asChild
              onClick={(event) => event.preventDefault()}
            >
              <Button className="folder-more-button" aria-label="Folder menu">
                <MoreHorizontal className="size-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel className="max-w-[200px] truncate">
                {folder.name}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {!trashMode && (
                <>
                  <DropdownMenuItem
                    className="shad-dropdown-item"
                    onClick={(event) => {
                      event.preventDefault();
                      openAction("rename");
                    }}
                  >
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="shad-dropdown-item"
                    onClick={(event) => {
                      event.preventDefault();
                      openAction("share");
                    }}
                  >
                    Share
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="shad-dropdown-item"
                    onClick={(event) => {
                      event.preventDefault();
                      openAction("favorite");
                    }}
                  >
                    {folder.isFavorite ? "Remove favorite" : "Favorite"}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="shad-dropdown-item"
                    onClick={(event) => {
                      event.preventDefault();
                      openAction("trash");
                    }}
                  >
                    Move to trash
                  </DropdownMenuItem>
                </>
              )}
              {trashMode && (
                <>
                  <DropdownMenuItem
                    className="shad-dropdown-item"
                    onClick={(event) => {
                      event.preventDefault();
                      openAction("restore");
                    }}
                  >
                    Restore
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="shad-dropdown-item"
                    onClick={(event) => {
                      event.preventDefault();
                      openAction("delete");
                    }}
                  >
                    Delete forever
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="folder-card-details">
        <p className="subtitle-2 line-clamp-1">{folder.name}</p>
        <FormattedDateTime
          date={trashMode ? folder.trashedAt : folder.$updatedAt}
          className="body-2 text-light-100"
        />
        <p className="caption line-clamp-1 text-light-200">
          {trashMode
            ? trashDaysLeft > 0
              ? `${trashDaysLeft} days left to restore`
              : "Restore window expired"
            : folder.users?.length
              ? `${folder.users.length} shared users`
              : "Private folder"}
        </p>
      </div>

      <Dialog open={Boolean(action && action !== "favorite")} onOpenChange={closeDialog}>
        <DialogContent className="shad-dialog button">
          <DialogHeader className="flex flex-col gap-3">
            <DialogTitle className="text-center text-light-100">
              {action === "rename" && "Rename folder"}
              {action === "share" && "Share folder"}
              {action === "trash" && "Move to trash"}
              {action === "restore" && "Restore folder"}
              {action === "delete" && "Delete forever"}
            </DialogTitle>

            {action === "rename" && (
              <Input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="share-input-field"
              />
            )}
            {action === "share" && (
              <div className="share-wrapper">
                <Input
                  type="email"
                  value={emails.join(",")}
                  placeholder="name@example.com, team@example.com"
                  onChange={(event) =>
                    setEmails(
                      event.target.value
                        .split(",")
                        .map((email) => email.trim())
                        .filter(Boolean),
                    )
                  }
                  className="share-input-field"
                />
                <p className="caption text-light-200">
                  Stored now for future folder sharing permissions.
                </p>
              </div>
            )}
            {["trash", "restore", "delete"].includes(action || "") && (
              <p className="delete-confirmation">
                {action === "delete"
                  ? "Permanently delete"
                  : action === "restore"
                    ? "Restore"
                    : "Move to trash"}{" "}
                <span className="delete-file-name">{folder.name}</span>?
              </p>
            )}
          </DialogHeader>
          <DialogFooter className="flex flex-col gap-3 md:flex-row">
            <Button onClick={closeDialog} className="modal-cancel-button">
              Cancel
            </Button>
            <Button
              onClick={handleAction}
              className="modal-submit-button"
              disabled={isLoading}
            >
              {action === "delete" ? "Delete" : action}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Link>
  );
};

export default FolderCard;
