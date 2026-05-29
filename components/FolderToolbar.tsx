"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { usePathname } from "next/navigation";
import FileUploader from "@/components/FileUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createFolder } from "@/lib/actions/folder.actions";

const folderColors: FolderColor[] = [
  "brand",
  "blue",
  "green",
  "orange",
  "pink",
  "slate",
];

const folderIcons: FolderIcon[] = ["folder", "briefcase", "star", "image"];

const FolderToolbar = ({
  ownerId,
  accountId,
  parentId,
}: {
  ownerId: string;
  accountId: string;
  parentId: string;
}) => {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState<FolderColor>("brand");
  const [icon, setIcon] = useState<FolderIcon>("folder");
  const [isLoading, setIsLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) return;

    setIsLoading(true);
    const folder = await createFolder({
      name: name.trim(),
      ownerId,
      accountId,
      parentId,
      color,
      icon,
      path,
    });

    setIsLoading(false);

    if (folder) {
      setName("");
      setColor("brand");
      setIcon("folder");
      setOpen(false);
    }
  };

  return (
    <div className="folder-toolbar">
      <Button className="folder-create-button" onClick={() => setOpen(true)}>
        <Plus className="size-5" />
        <span>New folder</span>
      </Button>

      <FileUploader
        ownerId={ownerId}
        accountId={accountId}
        folderId={parentId}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="shad-dialog button">
          <DialogHeader className="flex flex-col gap-3">
            <DialogTitle className="text-center text-light-100">
              Create folder
            </DialogTitle>
            <Input
              type="text"
              placeholder="Folder name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="share-input-field"
            />

            <div className="folder-field-group">
              <p className="caption font-medium text-light-100">Color</p>
              <div className="folder-swatch-list">

  {folderColors.map((item) => {

    const colorMap = {

      brand:
        "bg-amber-500",

      blue:
        "bg-sky-500",

      green:
        "bg-lime-500",

      orange:
        "bg-rose-500",

      pink:
        "bg-neutral-500",

      slate:
        "bg-fuchsia-500",
    };

    return (

      <button
        type="button"
        key={item}
        aria-label={`${item} folder color`}
        onClick={() => setColor(item)}
        className={`
          h-10
          w-10
          rounded-full
          border-4
          transition-all

          ${
            colorMap[
              item as keyof typeof colorMap
            ]
          }

          ${
            color === item
              ? "border-white scale-110"
              : "border-transparent"
          }
        `}
      />

    );
  })}

</div>
            </div>

            <div className="folder-field-group">
              <p className="caption font-medium text-light-100">Icon</p>
              <div className="folder-chip-list">
                {folderIcons.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={`folder-chip ${icon === item ? "folder-chip-active" : ""}`}
                    onClick={() => setIcon(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </DialogHeader>
          <DialogFooter className="flex flex-col gap-3 md:flex-row">
            <Button
              onClick={() => setOpen(false)}
              className="modal-cancel-button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              className="modal-submit-button"
              disabled={isLoading || !name.trim()}
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FolderToolbar;
