import { CONTACT_EMAIL } from "@/lib/contact";

// The contact address, tappable. The padding makes the tap area taller
// without moving the lines. On a narrow screen the address breaks after the @.
export default function ContactLink() {
  const [name, site] = CONTACT_EMAIL.split("@");
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: "#A3271F", fontWeight: 600, textDecoration: "underline", padding: "10px 0", overflowWrap: "anywhere" }}>{name}@<wbr />{site}</a>
  );
}
