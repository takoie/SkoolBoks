import {
  BookOpen,
  Pencil,
  MessageSquare,
  Headphones,
  Laptop,
  Users,
  Presentation,
  Coffee,
  Lightbulb,
  Sparkles,
} from "lucide-react";

export const CLASSROOM_ACTIVITIES = [
  {
    id: "lese",
    name: "Lese",
    shortName: "Lese",
    icon: BookOpen,
    description: "Stillelesing eller høytlesing i bok/tekst",
    accent: "sky",
  },
  {
    id: "skrive",
    name: "Skrive",
    shortName: "Skrive",
    icon: Pencil,
    description: "Skrivearbeid i bok, arbeidsark eller digitalt",
    accent: "fuchsia",
  },
  {
    id: "prate",
    name: "Prate / Diskutere",
    shortName: "Prate / Diskutere",
    icon: MessageSquare,
    description: "Parsamtale, diskusjon eller felles drøfting",
    accent: "violet",
  },
  {
    id: "lytte",
    name: "Lytte",
    shortName: "Lytte",
    icon: Headphones,
    description: "Lytte til lydbok, opptak eller musikkinstruksjon",
    accent: "teal",
  },
  {
    id: "pc",
    name: "Egenarbeid på PC",
    shortName: "Egenarbeid PC",
    icon: Laptop,
    description: "Individuelt arbeid på digital enhet",
    accent: "primary",
  },
  {
    id: "gruppe",
    name: "Gruppearbeid",
    shortName: "Gruppearbeid",
    icon: Users,
    description: "Samarbeid i grupper eller par",
    accent: "green",
  },
  {
    id: "plenum",
    name: "Plenumsundervisning / Gjennomgang",
    shortName: "Plenum",
    icon: Presentation,
    description: "Felles gjennomgang eller faglærerpresentasjon",
    accent: "gold",
  },
  {
    id: "pause",
    name: "Pause / Strekk på beina",
    shortName: "Pause",
    icon: Coffee,
    description: "Bevegelsespause, avspenning eller lufting",
    accent: "lime",
  },
  {
    id: "tenke",
    name: "Tenke / Egentid",
    shortName: "Tenke / Egentid",
    icon: Lightbulb,
    description: "Egentid, refleksjon eller oppsummering",
    accent: "peach",
  },
  {
    id: "annet",
    name: "Egen aktivitet / Annet",
    shortName: "Egen aktivitet",
    icon: Sparkles,
    description: "Legg til din helt egen egendefinerte klasseromsaktivitet",
    accent: "coral",
  },
];

export const ACTIVITIES_BY_ID = Object.fromEntries(
  CLASSROOM_ACTIVITIES.map((act) => [act.id, act])
);

export function getActivity(id) {
  return ACTIVITIES_BY_ID[id] || CLASSROOM_ACTIVITIES[0];
}

export const PRESET_SESSIONS = [
  {
    id: "preset-norsk-stasjonsundervisning",
    title: "Stasjonsundervisning norsk",
    intervals: [
      { id: "i1", activityId: "plenum", customTitle: "Gjennomgang av oppgaver", minutes: 5, seconds: 0 },
      { id: "i2", activityId: "lese", customTitle: "Stasjonsarbeid: Leseøkt", minutes: 12, seconds: 0 },
      { id: "i3", activityId: "skrive", customTitle: "Stasjonsarbeid: Skriveøving", minutes: 12, seconds: 0 },
      { id: "i4", activityId: "pause", customTitle: "Kort strekk på beina", minutes: 3, seconds: 0 },
      { id: "i5", activityId: "pc", customTitle: "Stasjonsarbeid: Skolestudio / PC", minutes: 12, seconds: 0 },
      { id: "i6", activityId: "tenke", customTitle: "Oppsummering og egenrefleksjon", minutes: 5, seconds: 0 },
    ],
  },
  {
    id: "preset-skriveokt-45m",
    title: "45 min skriveøkt",
    intervals: [
      { id: "s1", activityId: "plenum", customTitle: "Intro og skriveoppgave", minutes: 7, seconds: 0 },
      { id: "s2", activityId: "prate", customTitle: "Idémyldring i par", minutes: 5, seconds: 0 },
      { id: "s3", activityId: "skrive", customTitle: "Fokusert skriving", minutes: 18, seconds: 0 },
      { id: "s4", activityId: "pause", customTitle: "Pause og mikropause", minutes: 3, seconds: 0 },
      { id: "s5", activityId: "skrive", customTitle: "Ferdigstilling og bearbeiding", minutes: 12, seconds: 0 },
    ],
  },
  {
    id: "preset-matte-intervall",
    title: "Matte-økt med intervaller",
    intervals: [
      { id: "m1", activityId: "plenum", customTitle: "Introduksjon av ny regel", minutes: 10, seconds: 0 },
      { id: "m2", activityId: "pc", customTitle: "Digital oppgaveløsning", minutes: 15, seconds: 0 },
      { id: "m3", activityId: "pause", customTitle: "Fysisk avbrekk", minutes: 2, seconds: 0 },
      { id: "m4", activityId: "gruppe", customTitle: "Problemløsing i par", minutes: 15, seconds: 0 },
      { id: "m5", activityId: "tenke", customTitle: "Egenvurdering", minutes: 3, seconds: 0 },
    ],
  },
];

export function getIntervalSeconds(interval) {
  return (Number(interval?.minutes) || 0) * 60 + (Number(interval?.seconds) || 0);
}

export function getTotalSeconds(intervals = []) {
  return intervals.reduce((sum, interval) => sum + getIntervalSeconds(interval), 0);
}

export function formatDuration(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs} sek`;
  if (secs === 0) return `${mins} min`;
  return `${mins} min ${secs} sek`;
}

export function copySession(session) {
  return {
    ...JSON.parse(JSON.stringify(session)),
    id: crypto.randomUUID(),
    title: `${session.title} (kopi)`,
    createdAt: new Date().toISOString(),
  };
}
