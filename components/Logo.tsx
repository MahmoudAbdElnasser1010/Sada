import Image from "next/image";
import logo from "./assets/sada-logo.png";

/** Sada logo (mark, صدى and Sada), exported from the brand Figma file. */
export function Logo({ height = 44 }: { height?: number }) {
  const width = Math.round((logo.width / logo.height) * height);
  return <Image src={logo} alt="Sada صدى" width={width} height={height} className="logo" priority unoptimized />;
}
