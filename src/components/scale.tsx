export function LoadScale({ value, caption }: { value?: number; caption?: string }) {
  return (
    <div>
      <div
        className="scale"
        role="img"
        aria-label={value ? `Load ${value} on a scale of 1 to 10` : "Load scale from 1 to 10"}
      >
        {Array.from({ length: 10 }, (_, index) => {
          const n = index + 1;
          const on = value != null && n <= value;
          const mark = n >= 8;
          return (
            <span key={n} className={on ? (mark ? "tick on mark" : "tick on") : mark ? "tick mark" : "tick"}>
              <i />
              {n}
            </span>
          );
        })}
      </div>
      {caption ? <p className="muted">{caption}</p> : null}
    </div>
  );
}
