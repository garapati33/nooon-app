import { format } from "date-fns";

export function Dates({ from, to }: { from: Date; to: Date }) {
  return (
    <>
      <div className="flex flex-col rounded-lg bg-[#5A626B] p-4 text-white">
        <p>CHECK IN DATE</p>
        <p className="font-bold">{format(new Date(from), "PPP")}</p>
      </div>
      <div className="flex flex-col rounded-lg bg-[#5A626B] p-4 text-white">
        <p>CHECK OUT DATE</p>
        <p className="font-bold">{format(new Date(to), "PPP")}</p>
      </div>
    </>
  );
}
