/** Opacity and letter-spacing for each repeated watermark row. */
const WATERMARK_ROWS = [
  { y: "15%", opacity: 0.12, letterSpacing: 7 },
  { y: "30%", opacity: 0.09, letterSpacing: 3 },
  { y: "45%", opacity: 0.07, letterSpacing: 2 },
  { y: "60%", opacity: 0.06, letterSpacing: 4 },
  { y: "75%", opacity: 0.05, letterSpacing: 2 },
  { y: "90%", opacity: 0.03, letterSpacing: 5 },
];

const WATERMARK_TEXT = Array(8).fill("pfactorial").join("  ");

/** Decorative repeated-wordmark backdrop for the landing page. */
function BackgroundWatermark() {
  return (
    <div
      className="absolute top-5 left-0 w-full h-96 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        {WATERMARK_ROWS.map((row) => (
          <text
            key={row.y}
            x="50%"
            y={row.y}
            textAnchor="middle"
            fill={`rgba(34,197,94,${row.opacity})`}
            fontFamily="monospace"
            letterSpacing={row.letterSpacing}
            className="animate-pulse text-[35px] md:text-[55px]"
          >
            {WATERMARK_TEXT}
          </text>
        ))}
      </svg>
    </div>
  );
}

export default BackgroundWatermark;
