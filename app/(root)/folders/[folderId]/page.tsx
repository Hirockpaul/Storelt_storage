import FolderView from "@/components/FolderView";

const Page = async ({ params, searchParams }: SearchParamProps) => {
  const folderId = ((await params)?.folderId as string) || "";
  const searchText = ((await searchParams)?.query as string) || "";
  const sort = ((await searchParams)?.sort as string) || "$createdAt-desc";

  return (
    <FolderView folderId={folderId} searchText={searchText} sort={sort} />
  );
};

export default Page;
