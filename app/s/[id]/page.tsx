import { Suspense } from "react";
import SecretClient from "./SecretClient";

export default function SecretPage() {
  return (
    <Suspense fallback={<p className="py-20 text-center text-xl">Unwrapping… 🎁</p>}>
      <SecretClient />
    </Suspense>
  );
}
