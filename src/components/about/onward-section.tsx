import { Reveals } from '@/components/motion/reveals';
import { TransitionLink } from '@/components/ui/transition-link';
import { onward } from '@/data/about';

/** Three ways on. Each row opens from its middle, as the buttons do. */
export function OnwardSection() {
  return (
    <section aria-labelledby="onward-title" className="bg-mount text-ink">
      <Reveals className="shell py-24 lg:py-36">
        <h2 id="onward-title" data-reveal="lines" className="text-display-sm">
          See the work itself
        </h2>

        <ul className="mt-10 border-b border-ink/15 lg:mt-14">
          {onward.map((item) => (
            <li
              key={item.href}
              data-reveal="rise"
              className="border-t border-ink/15"
            >
              <TransitionLink
                href={item.href}
                className="group/row relative block overflow-hidden py-7 lg:py-9"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 scale-y-0 bg-rose transition-transform duration-500 ease-part group-hover/row:scale-y-100 group-focus-visible/row:scale-y-100"
                />
                <span className="relative flex flex-col gap-x-10 gap-y-2 transition-transform duration-500 ease-brand group-hover/row:translate-x-4 group-focus-visible/row:translate-x-4 lg:flex-row lg:items-baseline lg:justify-between lg:group-hover/row:translate-x-6 lg:group-focus-visible/row:translate-x-6">
                  <span className="font-display text-display-md tracking-[-0.022em]">
                    {item.label}
                  </span>
                  <span className="text-[1.0625rem]/[1.5] text-dusk transition-colors duration-300 group-hover/row:text-ink group-focus-visible/row:text-ink lg:w-[24rem] lg:pr-6">
                    {item.body}
                  </span>
                </span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </Reveals>
    </section>
  );
}
