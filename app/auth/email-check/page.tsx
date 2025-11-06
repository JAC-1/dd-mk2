import CheckEmail from "@/components/check-email-card";

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <CheckEmail />
      </div>
    </div>
  );
}
