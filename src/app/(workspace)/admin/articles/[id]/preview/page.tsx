import { Suspense } from "react";
import ArticlePreviewClient from "./ArticlePreviewClient";


async function ArticleLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ArticlePreviewClient articleId={id} />;
}

export default function ArticlePreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-white">
          <p className="text-sm text-[#767676]">Loading article...</p>
        </div>
      }
    >
      <ArticleLoader params={params} />
    </Suspense>
  );
}