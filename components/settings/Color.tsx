type Props = {
  attribute: string;
  attributeType: "fill" | "stroke";
  handleInputChange: (property: string, value: string) => void;
};

const swatches = ["#56ffa6", "#9b8aff", "#68baff", "#ff897a", "#fdd06e", "#14181f", "#ffffff"];

export default function Color({ attribute, attributeType, handleInputChange }: Props) {
  const label = attributeType === "fill" ? "Fill" : "Stroke";
  const hex = /^#[0-9a-f]{6}$/i.test(attribute) ? attribute : "#aabbcc";

  return (
    <section className="space-y-2 px-3 py-2">
      <label className="flex items-center gap-2 rounded-md border border-[var(--border)] p-1.5 text-xs font-medium">
        <input type="color" value={hex} aria-label={`${label} color`}
          className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
          onChange={(event) => handleInputChange(attributeType, event.target.value)} />
        <span>{label}</span>
        <span className="ml-auto truncate font-mono text-[var(--muted)]">{attribute || "None"}</span>
      </label>
      <div className="flex justify-between gap-1" aria-label={`${label} presets`}>
        {swatches.map((color) => (
          <button type="button" key={color} aria-label={`${label} ${color}`} title={color}
            aria-pressed={color === attribute.toLowerCase()}
            className="h-5 w-5 rounded-full border border-[var(--border)] outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-[var(--ink)]"
            style={{ backgroundColor: color }} onClick={() => handleInputChange(attributeType, color)} />
        ))}
      </div>
    </section>
  );
}
