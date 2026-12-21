import { playfair } from "./styles";

type Tag = "p" | "h1" | "h2" | "span";

export function PulsePantryMark({
  as = "p",
  className = "",
  id,
}: {
  as?: Tag;
  className?: string;
  id?: string;
}) {
  const Tag = as;
  return (
    <Tag id={id} className={className} style={playfair}>
      The Pulse{" "}
      <em style={{ fontStyle: "italic", fontWeight: 700 }}>Pantry</em>
    </Tag>
  );
}

export function PulsePantrySubline({ className = "" }: { className?: string }) {
  return <p className={className}>Commercial kitchen equipment store by Kitchen Pulse</p>;
}
