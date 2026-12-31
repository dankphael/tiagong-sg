import { redirect } from "next/navigation";

// /sprint has been absorbed into /contribute's First 100 Words board.
export default function SprintIndexPage() {
  redirect("/contribute");
}
