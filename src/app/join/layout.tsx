import { LegalFooter } from "@/components/legal-footer";

/** Invite landing: public before sign-in; legal footer for Meta App Review surfaces. */
export default function JoinLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <div className="mx-auto w-full max-w-md px-5 pb-10">
        <LegalFooter />
      </div>
    </>
  );
}
