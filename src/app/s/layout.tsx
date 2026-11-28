import { LegalFooter } from "@/components/legal-footer";

/** Public event share summary: anyone with the link; legal footer for Meta App Review surfaces. */
export default function SummaryLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <div className="mx-auto w-full max-w-md px-5 pb-10">
        <LegalFooter />
      </div>
    </>
  );
}
