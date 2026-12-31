import { visaCodes } from "@/lib/visa-purposes";

const sizes = {
  md: { main: "text-[2.75rem]", rest: "text-lg" },
  /** Grows with the visa list row it sits in */
  row: { main: "text-[2.75rem] @2xl:text-[4rem]", rest: "text-lg @2xl:text-2xl" },
  xl: { main: "text-[7rem] sm:text-[10rem]", rest: "text-4xl sm:text-5xl" },
};

/** Subclass number set large; paired subclasses (309 / 100) sit beside it. */
export function VisaCode({
  subclass,
  size = "md",
  className = "",
}: {
  subclass: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const [main, ...rest] = visaCodes(subclass);
  return (
    <span className={`visa-code flex items-start gap-1.5 ${className}`}>
      <span className="sr-only">{subclass}</span>
      <span aria-hidden="true" className={sizes[size].main}>
        {main}
      </span>
      {rest.length > 0 ? (
        <span aria-hidden="true" className={`flex flex-col gap-1 pt-px leading-[0.9]! opacity-75 ${sizes[size].rest}`}>
          {rest.map((code) => (
            <span key={code}>{code}</span>
          ))}
        </span>
      ) : null}
    </span>
  );
}
