import { useAuthStore } from "../store/authStore";

export default function ProviderStatusPage() {
  const user = useAuthStore(
    (state) => state.user,
  );

  const status =
    user?.provider_profile?.verification_status;

  return (
    <main>
      <h1>Provider Application</h1>

      {status === "pending" && (
        <>
          <p>
            Your provider application is currently
            under review.
          </p>

          <p>Status: Pending</p>
        </>
      )}

      {status === "rejected" && (
        <>
          <p>
            Your provider application was rejected.
          </p>

          <p>Status: Rejected</p>
        </>
      )}
    </main>
  );
}