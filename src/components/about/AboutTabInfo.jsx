export default function AboutTabInfo() {
  return (
    <div className="space-y-4 text-lg">
      <p>
        SkoolBoks samler verktøy, aktiviteter og undervisningsopplegg på ett sted, så du raskt kan
        vise dem på tavlen.
      </p>
      <p>Laget av Stian Taknæs.</p>
      <p>
        Har du forslag eller tilbakemeldinger? Skriv til{" "}
        <a href="mailto:stian@taknes.no" className="link font-semibold link-primary">
          stian@taknes.no
        </a>
        .
      </p>
      <p className="text-base text-ink-muted">Versjon {__APP_VERSION__}</p>
    </div>
  );
}
