import Link from "next/link";
import { requireUser } from "@/lib/auth/guards";
import { Panel } from "@/components/portal/Panel";
import { PasswordForm, TwoFactorForm } from "./AccountForms";

export default async function AccountPage() {
  const session = await requireUser();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <Link
          href="/portal"
          className="inline-flex items-center text-[13px] text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:min-h-11"
        >
          ← Portal
        </Link>
        <h1 className="mt-2 text-[26px] font-semibold tracking-tight text-ink">
          Your account
        </h1>
        <p className="mt-1 text-[14px] text-ink-muted">{session.user.email}</p>
      </header>

      <Panel title="Password">
        <PasswordForm />
      </Panel>

      <Panel title="Authenticator app">
        <TwoFactorForm />
      </Panel>
    </div>
  );
}
