import { useEffect, useRef, useState } from "react";
import CatIllustration from "./CatIllustrations";
import "./catEasterEgg.css";

const labels = {
  lounger: "Surprise the lounging cat",
  curious: "Surprise the curious cat",
  box: "Surprise the cat in the box",
};

export default function CatEasterEgg({ pose }) {
  const button = useRef(null);
  const settleTimer = useRef(null);
  const [startled, setStartled] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(button.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => clearTimeout(settleTimer.current), []);

  function startle() {
    if (settleTimer.current !== null) return;
    setStartled(true);
    settleTimer.current = setTimeout(() => {
      settleTimer.current = null;
      setStartled(false);
    }, 800);
  }

  return (
    <button
      ref={button}
      className="cat-easteregg"
      type="button"
      aria-label={labels[pose]}
      data-pose={pose}
      data-startled={startled}
      data-in-view={inView}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") startle();
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) startle();
      }}
      onClick={startle}
    >
      <CatIllustration pose={pose} />
    </button>
  );
}
