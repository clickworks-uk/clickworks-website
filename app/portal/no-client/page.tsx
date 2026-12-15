import { requireUser } from "@/lib/auth/guards";

/*
  A client account that is not attached to a client company. It should not
  happen, but if it does the portal says so plainly rather than showing an
  empty dashboard that looks like the client has no work with us.
*/
export default async function NoClientPage() {
  await requireUser();

  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <h1 className="text-[22px] font-semibold tracking-tight text-ink">
        Your account is not linked to a company yet
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
        Email info@getclickworks.com and we will sort it out. Nothing is
        missing from your account — it just has not been pointed at the right
        company.
      </p>
    </div>
  );
}
