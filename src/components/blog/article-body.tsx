import type { ReactNode } from 'react';
import { ArticleFigure, isUpright } from '@/components/blog/article-figure';
import { FoldMark } from '@/components/blog/fold-mark';
import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import type { Block, ListItem, Section } from '@/lib/blog-content';
import { cn } from '@/lib/utils';
import type { SectionFigure } from '@/types';

/** `**bold**` and `[text](url)`. Nothing else appears inline in the content. */
const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

/** A paper's abstract names its own parts. The names are kept visible. */
const ABSTRACT_PART =
  /^(Background|Objectives?|Methods|Results|Conclusions?|Keywords):\s+(.*)$/;

/** The text column: about 68 characters. Pictures may be wider than it. */
const MEASURE = 'max-w-[34.5rem]';

export function Inline({ text }: { text: string }) {
  return text
    .split(INLINE)
    .filter(Boolean)
    .map((part, index) => {
      const bold = part.match(/^\*\*([^*]+)\*\*$/);
      if (bold) return <Strong key={index}>{bold[1]}</Strong>;

      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) {
        return (
          <a
            key={index}
            href={link[2]}
            target="_blank"
            rel="noopener noreferrer"
            // One of these labels is a bare web address, with no space to wrap on.
            className={cn(
              CLEAR_OF_HEADER,
              'font-medium break-words text-eosin-deep underline decoration-eosin/40 underline-offset-[0.3em] transition-colors duration-300 hover:decoration-eosin',
            )}
          >
            {link[1]}
          </a>
        );
      }

      return part;
    });
}

const Strong = ({ children }: { children: ReactNode }) => (
  <strong className="font-semibold text-ink">{children}</strong>
);

function Item({ item }: { item: ListItem }) {
  return (
    <>
      {item.lead && <Strong>{item.lead}: </Strong>}
      <Inline text={item.text} />
    </>
  );
}

function Paragraph({ text, lead }: { text: string; lead?: boolean }) {
  if (lead) {
    return (
      <p className={cn(MEASURE, 'text-[1.3125rem]/[1.5] text-ink')}>
        <Inline text={text} />
      </p>
    );
  }

  const part = text.match(ABSTRACT_PART);

  return (
    <p className={cn('prose-brand mt-5', MEASURE)}>
      {part && <Strong>{part[1]}: </Strong>}
      <Inline text={part ? part[2] : text} />
    </p>
  );
}

function Blocks({ blocks, lead }: { blocks: Block[]; lead?: boolean }) {
  return blocks.map((block, index) => {
    switch (block.kind) {
      case 'heading':
        return (
          <h3 key={index} className={cn('mt-10 text-[1.4375rem]/[1.2]', MEASURE)}>
            {block.text}
          </h3>
        );

      case 'case':
        return (
          <div key={index} className={cn('mt-10 border-t border-ink/15 pt-5', MEASURE)}>
            <h3 className="text-[1.4375rem]/[1.2]">
              {block.label}
              {block.title && `: ${block.title}`}
            </h3>
            {block.body.map((text, i) => (
              <Paragraph key={i} text={text} />
            ))}
          </div>
        );

      case 'quote':
        return (
          <blockquote key={index} className="mt-12 mb-12 max-w-[24ch] font-display text-display-sm">
            <Inline text={block.text} />
          </blockquote>
        );

      case 'list':
        return (
          <ul
            key={index}
            className={cn(
              'prose-brand mt-5 list-disc space-y-2.5 pl-5 marker:text-eosin',
              MEASURE,
            )}
          >
            {block.items.map((item, i) => (
              <li key={i} className="pl-1.5">
                <Item item={item} />
              </li>
            ))}
          </ul>
        );

      default:
        return <Paragraph key={index} text={block.text} lead={lead && index === 0} />;
    }
  });
}

const SUMMARY = cn(
  CLEAR_OF_HEADER,
  'flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 transition-colors duration-300 hover:text-eosin-deep [&::-webkit-details-marker]:hidden',
);

function Questions({ faqs }: { faqs: NonNullable<Section['faqs']> }) {
  return (
    <div className={cn('mt-6 border-b border-ink/15', MEASURE)}>
      {faqs.map((faq) => (
        <details key={faq.id} className="group border-t border-ink/15">
          <summary className={SUMMARY}>
            <h3 className="font-body text-[1.0625rem]/[1.4] font-medium tracking-normal text-pretty">
              {faq.question}
            </h3>
            <FoldMark />
          </summary>
          <div className="pt-2 pr-10 pb-6 group-open:motion-safe:animate-in group-open:motion-safe:fade-in group-open:motion-safe:slide-in-from-top-1">
            {faq.answer.map((text, index) => (
              <p key={index} className="prose-brand not-first:mt-4">
                <Inline text={text} />
              </p>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}

/** Folded: the longest list here runs to thirty-six. */
function References({ items }: { items: ListItem[] }) {
  return (
    <details className={cn('group mt-6 border-y border-ink/15', MEASURE)}>
      <summary className={cn(SUMMARY, 'text-[1.0625rem] font-medium')}>
        {items.length} references
        <FoldMark />
      </summary>
      <ol className="list-decimal space-y-3 pt-2 pb-8 pl-9 text-[0.9375rem]/[1.55] text-dusk marker:tabular-nums">
        {items.map((item, index) => (
          <li key={index} className="pl-2 break-words">
            <Item item={item} />
          </li>
        ))}
      </ol>
    </details>
  );
}

function Content({ section, lead }: { section: Section; lead: boolean }) {
  if (section.variant === 'references') {
    return (
      <References
        items={section.blocks.flatMap((block) =>
          block.kind === 'list' ? block.items : [],
        )}
      />
    );
  }

  if (section.variant === 'faq' && section.faqs) {
    return <Questions faqs={section.faqs} />;
  }

  return <Blocks blocks={section.blocks} lead={lead} />;
}

/**
 * The article itself. Nothing in the text moves: someone is reading it. Only the
 * photographs open as they are reached.
 */
export function ArticleBody({
  sections,
  figures = [],
}: {
  sections: Section[];
  figures?: SectionFigure[];
}) {
  return (
    // Upright pictures may hang past the end of their own section into the next.
    // They stop at the end of the article.
    <div className="flow-root">
      {sections.map((section, index) => {
        const own = figures.filter((figure) => figure.section === section.id);
        // The one part people come back for, so it gets a field of its own.
        const takeaways = section.variant === 'takeaways';

        return (
          <section
            key={section.id}
            id={section.id}
            tabIndex={-1}
            className={cn(
              'scroll-mt-28 outline-none not-first:mt-14 lg:not-first:mt-16',
              takeaways &&
                'max-w-[40rem] rounded-2xl bg-rose-soft px-6 py-8 sm:px-8 [&_.prose-brand]:text-ink-soft',
            )}
          >
            {section.heading && (
              <h2 className={cn('text-display-xs', MEASURE)}>{section.heading}</h2>
            )}
            {own.filter(isUpright).map((figure) => (
              <ArticleFigure key={figure.image.src} figure={figure} />
            ))}
            <Content section={section} lead={index === 0 && !section.heading} />
            {own
              .filter((figure) => !isUpright(figure))
              .map((figure) => (
                <ArticleFigure key={figure.image.src} figure={figure} />
              ))}
          </section>
        );
      })}
    </div>
  );
}
