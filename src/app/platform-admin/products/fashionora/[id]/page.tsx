import FashionoraProductForm from "../FashionoraProductForm";

export default async function EditFashionoraProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <FashionoraProductForm productId={id} />;
}
