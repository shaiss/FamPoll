import { LegalFooter } from "@/components/legal-footer";

/** Link-seat voting shell: public (no Clerk) with legal links. */
export default function SeatLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <div className="mx-auto w-full max-w-md px-5 pb-10">
        <LegalFooter />
      </div>
    </>
  );
}
