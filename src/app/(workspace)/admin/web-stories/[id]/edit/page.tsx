import { Suspense } from "react";
import WebStoryScreen from "../WebStoryScreen";

export default function EditWebStoryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 p-8 text-gray-500">
          Loading Web Story...
        </div>
      }
    >
      <WebStoryScreen />
    </Suspense>
  );
}
