/** Names left to draw. Counts occurrences, so two students who share a name
    are drawn once each. */
export function remainingNames(students, drawn) {
  const left = [...drawn];
  return students.filter((name) => {
    const i = left.indexOf(name);
    if (i === -1) return true;
    left.splice(i, 1);
    return false;
  });
}

/** Draw order (1, 2, …) per student, or null when not drawn yet. */
export function drawOrder(students, drawn) {
  const left = [...drawn];
  return students.map((name) => {
    const i = left.indexOf(name);
    if (i === -1) return null;
    left[i] = null;
    return i + 1;
  });
}
