import Image from 'next/image';import Link from 'next/link';
export default function Brand({width=300}:{width?:number}){return <Link className="brand" href="/" aria-label="MedKenya — Find Medicines. Find Care." style={{'--brand-width':`${width}px`} as React.CSSProperties}><Image src="/medkenya-wordmark.webp" alt="MedKenya — Find Medicines. Find Care." width={1200} height={465} priority/></Link>}
