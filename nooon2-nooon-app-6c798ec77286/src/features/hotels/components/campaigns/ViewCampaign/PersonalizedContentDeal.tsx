import { Deal } from "@prisma/client";
import { format } from "date-fns";

export function PersonalizedContentDeal({
  selectedDeal,
}: {
  selectedDeal: Deal | undefined;
}) {
  return (
    <div className="flex flex-wrap justify-between gap-4 rounded-lg border bg-card p-4 text-white shadow">
      <div>
        <h4 className="text-lg font-bold">Following content deal:</h4>
      </div>
      <div className="flex flex-wrap gap-4">
        <div className="w-full rounded-md bg-white p-4 px-16 text-black shadow md:w-fit">
          <p className="text-center text-lg font-bold">{selectedDeal?.posts}</p>
          <p className="text-center">POSTS</p>
        </div>
        <div className="w-full rounded-md bg-white p-4 px-16 text-black shadow md:w-fit">
          <p className="text-center text-lg font-bold">{selectedDeal?.reels}</p>
          <p className="text-center">REELS</p>
        </div>
        <div className="w-full rounded-md bg-white p-4 px-16 text-black shadow md:w-fit">
          <p className="text-center text-lg font-bold">
            {selectedDeal?.stories}
          </p>
          <p className="text-center">STORIES</p>
        </div>
      </div>
    </div>
  );
}
