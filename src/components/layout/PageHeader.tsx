// Page title block (Figma "Page header" 512:7950 / 503:6789): a Newsreader
// Regular H1 in oxblood with an italic subline under it, inside the page
// gutters; optional `children` (e.g. the calendar's call-to-action row) sit
// 24px below. Server component, so the heading is in the HTML for crawlers.
export default function PageHeader({
  title,
  sub,
  children,
}: {
  title: React.ReactNode;
  sub?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-6 px-6 py-8 md:p-[42px]">
      <div className="flex flex-col gap-1">
        <h1
          className="text-oxblood text-[36px] leading-[40px] tracking-[-0.72px] md:text-[52px] md:leading-[52px] md:tracking-[-1.04px]"
          style={{ fontFamily: 'var(--font-serif)', fontWeight: 400 }}
        >
          {title}
        </h1>
        {sub && (
          <p
            className="text-[16px] leading-[24px] md:text-[18px] md:leading-[26px]"
            style={{ fontFamily: 'var(--font-serif)', fontWeight: 400, fontStyle: 'italic', color: 'rgb(90 31 46 / 0.62)' }}
          >
            {sub}
          </p>
        )}
      </div>
      {children}
    </header>
  );
}
