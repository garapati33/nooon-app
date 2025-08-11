import Pagination from "@/components/Pagination";
import { SearchInput } from "@/components/SearchInput";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageProps } from "@/lib/types/page-props";
import { UserTable } from "./_components/UsersTable";
import { listUsers } from "@/actions/workerActions";

export default async function AllUsersPage({
  searchParams,
}: PageProps<[], { query?: string; page?: string }>) {
  const query = searchParams.query || "";
  const currentPage = Number(searchParams?.page) || 1;

  const [data] = await listUsers({
    query,
    currentPage,
  });

  return (
    <>
      <div className="flex gap-4">
        <SearchInput placeholder="Search User" />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>View All Users</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            A comprehensive list of all users in the database, including
            workers, hotels, and influencers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UserTable users={data?.users} />
        </CardContent>
        <CardFooter>
          <Pagination
            currentPage={currentPage}
            totalPages={data?.totalPages || 1}
          />
        </CardFooter>
      </Card>
    </>
  );
}
