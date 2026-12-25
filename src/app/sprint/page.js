import { sprintData } from "@/lib/sprint";
import SprintProgress from "@/components/sprint/SprintProgress";

// /sprint: progress for every dialect in the 100-word sprint.
export const metadata = { title: "First 100 Kopitiam & Family Words — tiagongSG" };

export default function SprintIndexPage() {
  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 20px 56px" }}>
      <SprintProgress pageTitle={sprintData()?.title || "First 100 words"} />
    </div>
  );
}
