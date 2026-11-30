import Image from "next/image";
import Link from "next/link";
import { WRAP } from "./ui";

/** Short "who made this" block for sub pages, so every page has a named, linked author. */
export default function AuthorBio() {
  return (
    <aside aria-label="About the author" className={`${WRAP} pb-12 pt-4`}>
      <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
        <Image
          src="/images/stock/profilepic.jpg"
          alt="Yash Dingar"
          width={64}
          height={64}
          className="size-16 shrink-0 rounded-full object-cover"
        />
        <div>
          <p className="mono-label">Written and built by</p>
          <p className="mt-1 font-semibold text-text">
            <Link href="/" className="hover:text-accent">
              Yash Dingar
            </Link>{" "}
            <span className="font-normal text-muted">· Full-stack &amp; security engineer</span>
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Computer Science undergraduate at SRMIST. Led development of SHINE, an academic portal used by 2,500+ students, and
            spent ten months as a software engineering intern at Maz Software Solutions. Google Cybersecurity Professional
            Certificate.
          </p>
        </div>
      </div>
    </aside>
  );
}
