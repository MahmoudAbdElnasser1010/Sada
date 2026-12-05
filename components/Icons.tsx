const P: Record<string, string> = {
  "Business & trade": "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  Digital: "M4 5h16v11H4zM9 20h6M12 16v4",
  Education: "M3 9l9-5 9 5-9 5zM7 11v5c3 2 7 2 10 0v-5",
  Environment: "M5 19c0-8 6-13 14-14-1 8-6 14-14 14zM5 19l7-7",
  Health: "M12 20s-7-4.3-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.7-7 10-7 10z",
  Housing: "M4 11l8-6 8 6v9H4zM10 20v-5h4v5",
  Transport: "M6 4h12a2 2 0 0 1 2 2v9H4V6a2 2 0 0 1 2-2zM4 11h16M7 19l1-4M17 19l-1-4M8 15h.01M16 15h.01",
  search: "M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM20 20l-4-4",
  arrow: "M5 12h14M13 6l6 6-6 6",
  check: "M5 12l5 5 9-10",
  close: "M6 6l12 12M18 6L6 18",
  doc: "M7 3h7l5 5v13H7zM14 3v5h5",
  clock: "M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 7v5l3 2",
  people: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6M21 20a6 6 0 0 0-4-5.6",
  pen: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  translate: "M5 8l6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6",
};

export function Icon({ name, size = 20, stroke = 1.8 }: { name: string; size?: number; stroke?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="icon"
    >
      <path d={P[name] || P.doc} />
    </svg>
  );
}
