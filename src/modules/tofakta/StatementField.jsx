import ImageField from "./ImageField";

function StatementField({ statement, index, isLie, onChangeText, onSetLie, onImageChange }) {
  return (
    <ImageField
      imagePath={statement.imagePath}
      onImageChange={onImageChange}
      className={`rounded-box border-2 p-4 ${isLie ? "border-error" : "border-base-300"}`}
    >
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
        <input type="radio" checked={isLie} onChange={onSetLie} className="radio radio-error" />
        Dette er løgnen
      </label>
      <textarea
        value={statement.text}
        onChange={(e) => onChangeText(e.target.value)}
        placeholder="Skriv en påstand"
        aria-label={`Påstand ${index + 1}`}
        rows={3}
        className="textarea w-full text-lg"
      />
    </ImageField>
  );
}

export default StatementField;
