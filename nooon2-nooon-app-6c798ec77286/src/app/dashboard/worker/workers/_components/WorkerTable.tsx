import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listWorkers } from "@/actions/workerActions";
import { getUserId } from "@/utils/getUserId";
import { WorkerTableRow } from "@/app/dashboard/worker/workers/_components/WorkerTableRow";

export async function WorkerTable() {
  const [workers, error] = await listWorkers();

  if (!workers || error) return null;

  const userId = await getUserId();

  const isOnlyUser = workers.length === 1 && workers[0].user.id === userId;

  return (
    <Table className="overflow-y-scroll">
      <TableHeader>
        <TableRow>
          <TableHead className="hidden md:table-cell">Image</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="overflow-y-scroll">
        {workers.map((worker) => (
          <WorkerTableRow
            key={worker.userId}
            worker={worker}
            userId={userId}
            isOnlyUser={isOnlyUser}
          />
        ))}
      </TableBody>
    </Table>
  );
}
