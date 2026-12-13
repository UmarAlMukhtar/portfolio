const paper = "var(--cat-paper, var(--bg))";

function Lounger() {
  return (
    <>
      <path className="cat-art__tail" d="M149 73c13 3 18-9 14-22-3-10-5-17 1-23 4-4 11-2 9 4-3 7 0 11 3 19 8 21-2 38-23 38Z" />
      <g className="cat-art__body">
        <path d="M35 77c9-5 14-11 24-19 16-13 39-16 59-11 14 3 22 3 32 11 9 7 12 17 7 24-6 8-20 9-38 8l-57-1c-13 0-22-3-27-12Z" />
        <path d="M108 52c1-9 3-17 9-19 3-1 7 1 6 5l-5 15Z" />
        <path className="cat-art__paw" d="M62 62c1-11 6-17 13-19 5-1 8 3 4 7-4 5-3 9-2 14Z" />
        <path d="M85 76c5-6 8-9 12-10 4-2 8 0 8 4-1 5-7 10-9 13m29-10c0-5 4-7 7-5 6 2 9 1 10-2" fill="none" stroke={paper} strokeWidth="1.7" strokeLinecap="round" />
      </g>
      <g className="cat-art__head">
        <path className="cat-art__ears" d="M15 73 6 62c-1-2 0-3 2-2l16 4Zm12-10-1-14c0-2 2-2 3-1l12 12Z" />
        <path d="M12 78c1-12 12-22 25-20 12 2 23 13 18 23-4 8-22 10-34 7-6-2-10-5-9-10Z" />
        <g className="cat-art__eyes" fill={paper}>
          <ellipse cx="23" cy="78" rx="4.5" ry="5" />
          <ellipse cx="39" cy="70" rx="4.8" ry="5.4" />
          <g className="cat-art__pupils" fill="currentColor">
            <ellipse cx="23.8" cy="77" rx="2.2" ry="3.1" />
            <ellipse cx="39.8" cy="69" rx="2.3" ry="3.2" />
          </g>
        </g>
        <path d="m33 78 4-1-1 3c0 1-1 1-1 0Z" fill={paper} />
      </g>
    </>
  );
}

function Curious() {
  return (
    <>
      <path className="cat-art__tail" d="M62 88c-15 9-40 9-46-3-4-7 0-15 6-16 4-1 6 3 3 6-4 6 2 11 12 10 7 0 14-3 20-6Z" />
      <g className="cat-art__body">
        <path d="M46 85c-5-14 2-37 18-45 11-6 22 0 26 13 3 10 0 20-1 29 0 5 7 4 7 9 0 3-4 4-10 4H63c-9 0-15-3-17-10Z" />
        <path className="cat-art__paw" d="M82 53c13-1 19 7 25 13 4 5 12 1 15 4 4 5-6 10-13 9-11-1-16-6-24-10-6-3-10-14-3-16Z" />
        <path d="M64 84c5-2 11-1 14 2" fill="none" stroke={paper} strokeWidth="1.7" strokeLinecap="round" />
      </g>
      <g className="cat-art__head">
        <path className="cat-art__ears" d="M60 32c-3-10-4-21-1-22 4-1 10 5 15 11l10-1c4-5 11-9 14-7 3 2 0 13-1 20Z" />
        <path d="M57 34c2-10 10-15 22-15 14 0 22 7 23 17 1 13-11 20-24 19-14-1-23-9-21-21Z" />
        <g className="cat-art__eyes" fill={paper}>
          <ellipse cx="73" cy="35" rx="6" ry="7.3" />
          <ellipse cx="90.5" cy="36" rx="5.4" ry="6.9" />
          <g className="cat-art__pupils" fill="currentColor">
            <ellipse cx="75.1" cy="36.6" rx="2.7" ry="4.3" />
            <ellipse cx="92.1" cy="37.5" rx="2.5" ry="4" />
          </g>
        </g>
        <path d="m80 44 4 .4-2 2.2Z" fill={paper} />
      </g>
      <g className="cat-art__mug" fill={paper} stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round">
        <path d="M146 73c15-5 17 10 2 12" fill="none" />
        <path d="M124 67c0 13 2 26 11 27 10 0 15-10 15-25Z" />
        <ellipse cx="137" cy="68" rx="13" ry="4.5" />
        <path d="M129 68c5-1 11 0 15 1" fill="none" strokeLinecap="round" strokeWidth="1.4" />
      </g>
      <g className="cat-art__spill" fill="var(--cat-coffee, currentColor)">
        <path className="cat-art__spill-stream" d="M162 80c7 0 13 5 14 11 1 4 0 8-3 10 1-5-1-9-4-12-2-3-7-4-7-9Z" />
        <g className="cat-art__spill-drops">
          <path d="M174 77c3 0 7 3 5 5-2 1-5-3-5-5Z" />
          <path d="M181 88c2 2 3 5 1 6-2 0-2-4-1-6Z" />
          <circle cx="167" cy="95" r="1.2" />
        </g>
        <path className="cat-art__spill-puddle" d="M158 101c3-3 9-1 13-2 5-1 10 1 10 3 0 3-6 3-11 2-5-1-15 1-12-3Z" />
      </g>
    </>
  );
}

function BoxCat() {
  return (
    <>
      <g className="cat-art__box" fill={paper} stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round">
        <path d="m42 61 22-15 55 3 25 13-26 16-53 1Z" />
        <path d="m42 61 22-15 55 3 25 13-26 16-53 1Z" fill="currentColor" opacity=".2" stroke="none" />
      </g>
      <path className="cat-art__tail" d="M111 67c11-1 17-4 22-9 5-6 0-14-5-11-3 2-2 5-5 7-4 3-8 2-13 3Z" />
      <path className="cat-art__body" d="M58 61c4-17 27-25 43-21 16 4 25 14 24 27-1 10-9 13-25 14H67c-10-4-12-12-9-20Z" />
      <g className="cat-art__head">
        <path className="cat-art__ears" d="M57 39c-2-11-1-24 3-24 4 0 9 6 13 11l12-1c5-7 13-12 16-10 3 2 3 15 1 24Z" />
        <path d="M53 45c0-15 11-24 27-24 17 0 27 8 28 23 1 14-10 22-27 22-18 0-29-7-28-21Z" />
        <g className="cat-art__eyes" fill={paper}>
          <ellipse cx="70.5" cy="42" rx="7.1" ry="7.3" />
          <ellipse cx="89.5" cy="41" rx="7.5" ry="7.6" />
          <g className="cat-art__pupils" fill="currentColor">
            <ellipse cx="71" cy="42.5" rx="3.4" ry="3.9" />
            <ellipse cx="90" cy="41.5" rx="3.7" ry="4" />
          </g>
        </g>
        <path d="m78 51 5-.3-2.4 2.8Z" fill={paper} />
      </g>
      <g className="cat-art__box" fill={paper} stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round">
        <path d="M43 62 86 73l57-11-7 31-48 10-39-10Z" />
        <path d="m43 62 43 11-12 12-42-13Zm43 11 57-11 10 7-51 15Z" />
        <path d="m86 73 2 30" fill="none" />
        <path d="m118 87 11-2" fill="none" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </>
  );
}

const illustrations = {
  lounger: Lounger,
  curious: Curious,
  box: BoxCat,
};

export default function CatIllustration({ pose }) {
  const Illustration = illustrations[pose];
  return (
    <svg className="cat-art" viewBox="0 0 184 110" fill="currentColor" aria-hidden="true" focusable="false">
      <Illustration />
    </svg>
  );
}
