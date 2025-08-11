import { useFormContext } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { FormField, FormItem, FormMessage } from "@/components/ui/form";

export function CampaignInformationsSection() {
  const form = useFormContext();

  return (
    <div className="w-full rounded-lg border bg-white p-6 shadow-sm">
      <div className="mx-auto grid max-w-4xl grid-cols-2 gap-8">
        {/* Left Column: Title and Description */}
        <div>
          <h2 className="mb-2 text-lg font-medium">
            Last but not least let us know how you prefer to handle booking
          </h2>
          <p className="text-sm text-gray-600">
            You can either leave us an email to send all the details when the
            campaign has been confirmed or you can create us a special booking
            code which we can use to book rooms for creators 100% off
          </p>
        </div>

        {/* Right Column: Booking Instructions */}
        <div className="rounded-lg border bg-gray-50 p-6">
          <h3 className="mb-3 text-sm font-medium">
            Booking instructions for nooon
          </h3>
          <FormField
            control={form.control}
            name="instructions_nooon"
            render={({ field }) => (
              <FormItem>
                <Textarea
                  {...field}
                  className="min-h-[180px] w-full resize-none border-0 bg-gray-50"
                />
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>
  );
}
