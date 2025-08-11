import { getProducts } from "@/actions/payment/productActions";
import Image from "@/components/image";
import { SubscriptionPlans } from "@/components/subscription/SubscriptionPlans";
import { Product, Price } from "@prisma/client";

interface ProductMetadata {
  campaign?: string;
  analytics?: string;
  benefit?: string;
  influencer?: string;
  rooms?: string;
  [key: string]: any;
}

export interface ProductWithMetadata extends Product {
  metadata: ProductMetadata;
  prices: Price[];
}

export default async function SubscriptionPage({
  params,
}: {
  params: { hotelId: string };
}) {
  const products = await getProducts();
  return (
    <div className="min-h-screen w-full bg-card p-12">
      <Image
        src="/1nooon-logo-white.png"
        fromPublicFolder
        className="mx-auto"
        width={140}
        height={25}
        alt="Nooon Life Logo"
      />
      <div className="mx-auto mt-9 max-w-[1320px] space-y-8 rounded-2xl bg-white px-4 py-16 md:px-24">
        <h2 className="text-center text-2xl font-medium text-secondary">
          Choose your subscription
        </h2>

        <SubscriptionPlans
          products={products as ProductWithMetadata[]}
          isOnboarding={true}
          hotelId={params.hotelId}
        />
      </div>
    </div>
  );
}
