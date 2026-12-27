import Image from "next/image";
import Link from "next/link";
import { SilkHero } from "@/components/SilkHero";

export default function HomePage() {
  return (
    <main className="flex w-full flex-1 flex-col lg:flex-row">
      <SilkHero className="flex flex-col items-center gap-3 px-6 pt-24 pb-20 text-center lg:flex-1 lg:justify-center lg:py-10">
        <Image
          src="/kupa-logo.svg"
          alt="Kupa logo"
          width={120}
          height={120}
          priority
          className="h-auto w-[clamp(120px,11vw,200px)]"
        />
        <h1 className="mt-4 font-display text-[clamp(40px,5.5vw,96px)] font-extrabold leading-none">
          Kupa
        </h1>
        <p className="text-[clamp(17px,1.6vw,28px)] font-medium text-ink/85">
          הקופה המשותפת של הדירה
        </p>
      </SilkHero>

      <section className="flex flex-1 flex-col items-center px-6 py-10 lg:justify-center">
        <div className="flex w-full max-w-md flex-1 flex-col justify-end gap-3 lg:flex-none">
          <p className="mb-8 text-center text-[clamp(15px,1.2vw,20px)] text-muted">
            קניות, הוצאות וחובות. הכל במקום אחד.
          </p>

          <button
            type="button"
            className="h-[54px] rounded-full bg-white text-[15px] font-bold text-[#111]"
          >
            המשך עם Google
          </button>

          <Link
            href="/signup"
            className="flex h-[54px] items-center justify-center rounded-full bg-brand text-[15px] font-bold text-[#111]"
          >
            הרשמה עם אימייל
          </Link>

          <p className="mt-3 text-center text-[13.5px] font-medium text-muted">
            כבר יש לך חשבון?{" "}
            <Link href="/login" className="text-brand">
              התחברות
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
