import Link from "next/link";
import Image from "next/image";

// The seal and the name, the same in the header and the footer.
export default function Lockup({ size, preload = false }) {
  return (
    <Link href="/" className="lockup">
      <Image src="/icons/brand-seal.svg" alt="" width={size} height={size} {...(preload ? { preload: true } : { loading: "eager" })} style={{ width: size, height: size }} />
      <span>
        <span className="lockup-name">tiagongSG</span>
        <span className="lockup-cn" lang="zh-Hans">听讲方言</span>
      </span>
    </Link>
  );
}
