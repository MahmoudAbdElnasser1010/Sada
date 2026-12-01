import { MyResponses } from "@/components/MyResponses";
import { PageHead } from "@/components/PageHead";

export const metadata = { title: "My responses · Sada" };

export default function Page() {
  return (
    <>
      <PageHead
        crumbs={[{ label: "My responses" }]}
        overline="Your account"
        title="My responses"
        lede="Consultations you've responded to, where each one stands, and when the government's response is due."
      />
      <MyResponses />
    </>
  );
}
