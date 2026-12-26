import AuditForm from "./AuditForm";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 px-4 py-12">
      <h1 className="text-2xl font-semibold">ELXIV Website Auditor</h1>
      <AuditForm />
    </main>
  );
}
