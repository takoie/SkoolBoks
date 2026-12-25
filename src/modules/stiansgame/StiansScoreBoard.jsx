import { getGroupTotal, getMarkDelta } from "../../lib/stiansGame";

function formatLiveCell(prevPoints, mark, pointsPerRound) {
  if (mark === undefined) return String(prevPoints);
  const delta = getMarkDelta(pointsPerRound, mark);
  if (delta === 0) return String(prevPoints);
  const sign = delta > 0 ? "+" : "";
  return `${prevPoints}${sign}${delta}`;
}

export default function StiansScoreBoard({
  groups,
  categories,
  scores,
  review,
  pointsPerRound,
  bonusEnabled,
  reviewingGroupId,
}) {
  const reviewedCategory = review ? categories[review.categoryIndex] : null;

  const cellClass = (cat) => (cat === reviewedCategory ? "bg-primary/15" : "");

  return (
    <div className="max-h-full min-h-0 flex-[2] self-stretch overflow-auto rounded-box border border-base-300 bg-base-100 shadow-clay">
      <table className="table-pin-rows table w-full text-lg [&_td]:px-3 [&_th]:px-3">
        <thead>
          <tr className="bg-neutral font-heading text-base text-neutral-content">
            <th scope="col">Lag</th>
            <th scope="col" className="text-right">
              Totalt
            </th>
            {categories.map((cat) => (
              <th
                key={cat}
                scope="col"
                className={`text-right ${cat === reviewedCategory ? "underline" : ""}`}
              >
                {cat}
              </th>
            ))}
            {bonusEnabled && (
              <th scope="col" className="text-right">
                Bonus
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {groups.map((g) => {
            const entry = scores[g.id] ?? { byCategory: {}, bonus: 0 };
            const isReviewing = g.id === reviewingGroupId;
            return (
              <tr key={g.id} className={isReviewing ? "bg-primary/15" : ""}>
                <th scope="row" className="font-heading font-bold whitespace-nowrap text-ink">
                  {g.name}
                </th>
                <td className="text-right font-heading text-2xl font-extrabold text-ink tabular-nums">
                  {getGroupTotal(scores, g.id)}
                </td>
                {categories.map((cat) => (
                  <td key={cat} className={`text-right tabular-nums ${cellClass(cat)}`}>
                    {formatLiveCell(
                      entry.byCategory[cat] ?? 0,
                      review?.marks[g.id]?.[cat],
                      pointsPerRound
                    )}
                  </td>
                ))}
                {bonusEnabled && <td className="text-right tabular-nums">{entry.bonus}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
