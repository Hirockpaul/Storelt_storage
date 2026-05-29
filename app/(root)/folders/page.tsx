import FolderView from "@/components/FolderView";

const Page = async ({ searchParams }: SearchParamProps) => {
  const searchText = ((await searchParams)?.query as string) || "";
  const sort = ((await searchParams)?.sort as string) || "$createdAt-desc";

  return <FolderView searchText={searchText} sort={sort} />;
};

export default Page;
