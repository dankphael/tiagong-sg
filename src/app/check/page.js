import { redirect } from "next/navigation";

// /check has been folded into the Dictionary word cards (custodians can
// confirm or fix words directly inside any Dictionary entry).
export default function CheckPage() {
  redirect("/dictionary");
}
