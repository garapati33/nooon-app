/**
 * /hotels/[hotelId]/page.tsx calls notFound() if we cannot fetch a hotel.
 * https://nextjs.org/docs/app/api-reference/functions/not-found
 * https://nextjs.org/docs/app/api-reference/file-conventions/not-found
 */

import { redirect } from "next/navigation";

// TODO: Make this pretty
export default function HotelNotFoundPage() {
  return <div>Oops, couldnt find specific hotel.</div>;
}
