export default function AboutTabLicenses({ groups }) {
  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.category}>
          <h3 className="mb-1 font-heading text-lg font-bold">{group.category}</h3>
          <ul className="divide-y divide-base-300 border-t border-base-300">
            {group.items.map((item) => (
              <li key={item.name} className="flex items-start justify-between gap-4 py-3">
                <div>
                  <p className="font-semibold">
                    {item.name}{" "}
                    <span className="text-sm font-normal text-ink-muted">{item.version}</span>
                  </p>
                  <p className="text-sm text-ink-muted">{item.description}</p>
                </div>
                <span className="shrink-0 text-sm font-semibold">{item.license}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
