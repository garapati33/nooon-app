import { cn } from "@/lib/common/utils";

// TODO: this component can be made better
export function Stepper({
  currentStep,
  steps,
}: {
  currentStep: string;
  steps: { [key: string]: string }[];
}) {
  let currentIdx = steps.findIndex((step) => step.value === currentStep);

  return (
    <div className="rounded-md border bg-white p-4 shadow-sm">
      <div className="grid grid-cols-3 gap-4 md:flex md:items-center">
        {steps.map((step, index) => (
          <>
            <div key={step.key} className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "size-3 rounded-full bg-muted-foreground md:size-6",
                  currentIdx >= index && "bg-primary",
                )}
              ></div>
              <p
                className={cn(
                  "text-center text-xs font-medium text-muted-foreground md:text-sm",
                  currentIdx >= index && "text-primary",
                )}
              >
                {step.value.replace("_", " ")}
              </p>
            </div>
            <div
              className={cn(
                "hidden w-full bg-muted-foreground last-of-type:hidden md:mb-4 md:block md:h-1",
                currentIdx > index && "bg-primary",
              )}
            ></div>
          </>
        ))}
      </div>
    </div>
  );
}
