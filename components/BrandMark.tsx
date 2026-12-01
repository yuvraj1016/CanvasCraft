import Image from "next/image";

export default function BrandMark({ size, className }: { size: number; className?: string }) {
  return <Image src="/icon.svg" width={size} height={size} className={className} alt="" unoptimized />;
}
