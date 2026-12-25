import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * Text as large as its box allows, wrapping between words. The parent decides
 * the box size (flex-1/min-h-0 or a fixed size). If even the smallest size is
 * too tall the box scrolls.
 *
 * `max` caps the size in rem, `maxRatio` caps it relative to the box height.
 * `hold` stops the text from growing, so it does not jump in size while names
 * flicker past.
 */
export default function FitText({
  children,
  hold = false,
  max = Infinity,
  maxRatio = 1,
  className = "",
  boxClassName = "",
}) {
  const boxRef = useRef(null);
  const textRef = useRef(null);
  const sizeRef = useRef(0);
  const fitRef = useRef(null);

  fitRef.current = () => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box?.clientWidth || !box.clientHeight) return;
    // A scrollbar that shows up while measuring would narrow the box.
    box.style.overflowY = "hidden";
    const style = getComputedStyle(box);
    const width = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height =
      box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const fits = (size) => {
      text.style.fontSize = `${size}px`;
      return text.scrollWidth <= width + 1 && text.offsetHeight <= height + 1;
    };

    let low = rem;
    let high = Math.max(rem, Math.min(height * maxRatio, max * rem));
    if (hold && sizeRef.current) high = Math.min(high, sizeRef.current);
    if (fits(high)) {
      low = high;
    } else {
      while (high - low > 1) {
        const mid = (low + high) / 2;
        if (fits(mid)) low = mid;
        else high = mid;
      }
      if (!fits(low)) box.style.overflowY = "auto";
    }
    sizeRef.current = low;
  };

  useLayoutEffect(() => fitRef.current());

  useEffect(() => {
    const observer = new ResizeObserver(() => fitRef.current());
    observer.observe(boxRef.current);
    document.fonts?.ready.then(() => fitRef.current());
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      className={`flex size-full min-h-0 min-w-0 flex-1 overflow-hidden ${boxClassName}`}
    >
      <div
        ref={textRef}
        className={`m-auto w-full text-center font-heading leading-[1.1] font-bold text-balance whitespace-pre-line ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

/** Several names on shared lines; a single name may wrap between its words. */
export function FitNames({ names }) {
  if (names.length === 1) return names[0];
  return names.map((name, i) => (
    <span key={i} className="mx-[0.3em] inline-block whitespace-nowrap">
      {name}
    </span>
  ));
}
