import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import { RedirectOnSignedIn } from "@/components/RedirectOnSignedIn";

export default function HomePage() {
  return (
    <main style={{ padding: 24 }}>
      <h1>Expense Tracker</h1>

      <SignedIn>
        <RedirectOnSignedIn to="/transactions/new" />
      </SignedIn>

      <SignedOut>
        <p>User is not authenticated.</p>
        <SignInButton />
      </SignedOut>
    </main>
  );
}
