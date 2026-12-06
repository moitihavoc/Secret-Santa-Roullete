// Pure-CSS snowfall. Values are derived from the index so server and client render the same markup.
export default function Snow({ count = 40 }: { count?: number }) {
  return (
    <div className="snow" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            width: `${4 + (i % 4) * 3}px`,
            height: `${4 + (i % 4) * 3}px`,
            animationDuration: `${9 + (i % 6) * 2}s`,
            animationDelay: `-${(i * 1.3) % 12}s`,
            opacity: 0.5 + (i % 5) * 0.1,
          }}
        />
      ))}
    </div>
  );
}
