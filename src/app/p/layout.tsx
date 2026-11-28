import { LegalFooter } from "@/components/legal-footer";

/** Personal-link claim flow: public shell with legal links. */
export default function PersonalLinkLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <div className="mx-auto w-full max-w-md px-5 pb-10">
        <LegalFooter />
      </div>
    </>
  );
}
