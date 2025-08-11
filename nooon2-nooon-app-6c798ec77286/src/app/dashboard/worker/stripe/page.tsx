import { getProducts } from "@/actions/payment/productActions";
import { SyncButton } from "./_components/SyncButton";

export default async function StripeSettingsPage() {
  const products = await getProducts();

  return (
    <div className="flex flex-col gap-4 p-6">
      <h1 className="mb-4 text-2xl font-bold">Stripe Settings</h1>
      <div className="space-y-6">
        {products
          // @ts-expect-error
          .filter((product) => product.metadata?.app)
          .map((product: any) => (
            <div key={product.id} className="rounded-lg border p-4 shadow-sm">
              <h2 className="text-xl font-semibold">{product.name}</h2>
              <p className="text-gray-600">{product.description}</p>

              <h3 className="mt-2 font-medium">Prices:</h3>
              <ul className="list-inside list-disc">
                {product.prices.map((price: any) => (
                  <li key={price.id} className="text-gray-700">
                    {price.currency.toUpperCase()} {price.unitAmount / 100} /{" "}
                    {price.interval}
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
      <SyncButton />
    </div>
  );
}
