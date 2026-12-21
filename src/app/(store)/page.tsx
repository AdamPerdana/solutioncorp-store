import type { Metadata } from "next";
import HeroBanner from "@/components/home/HeroBanner";
import ProductCatalog from "@/components/product/ProductCatalog";
import { getProducts } from "@/lib/products/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const products = await getProducts();

  return (
    <>
      <HeroBanner />
      <ProductCatalog products={products} />
    </>
  );
}