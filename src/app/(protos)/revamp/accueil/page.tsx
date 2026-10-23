import { Suspense } from "react";
import { Proto } from "./_proto/proto";

export default function Page() {
  return (
    <Suspense>
      <Proto />
    </Suspense>
  );
}
