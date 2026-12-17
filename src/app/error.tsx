// 'use client';

// import { Button } from '@/components/ui/button';

// export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
//   return (
//     <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
//       <h1 className="text-4xl font-semibold text-brand-800">Something went wrong</h1>
//       <p className="max-w-md text-muted-foreground">An unexpected error occurred. Please try again.</p>
//       <Button onClick={reset}>Try again</Button>
//     </div>
//   );
// }


'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('NEXT.JS ERROR:', error);
    console.error('ERROR STACK:', error.stack);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-4xl font-semibold text-brand-800">
        Something went wrong
      </h1>

      <p className="max-w-md text-muted-foreground">
        {error.message || 'An unexpected error occurred.'}
      </p>

      <Button onClick={reset}>
        Try again
      </Button>
    </div>
  );
}

