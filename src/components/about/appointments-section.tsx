import { Reveals } from '@/components/motion/reveals';
import { appointments } from '@/data/about';

const HEADINGS = ['Years', 'Post', 'Place', 'Work'];

const COLUMNS =
  'grid gap-x-8 lg:grid-cols-[8.5rem_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.25fr)] xl:gap-x-12';

/**
 * The posts she has held, as the table a CV would have.
 *
 * Laid out with grid so a row can stack on a phone. Changing `display` can cost
 * a table its semantics, so the roles are written out.
 */
export function AppointmentsSection() {
  return (
    <section
      id="appointments"
      aria-labelledby="appointments-title"
      className="bg-mount text-ink"
    >
      <Reveals className="shell py-24 lg:py-36">
        <h2
          id="appointments-title"
          data-reveal="lines"
          className="text-display-md"
        >
          Appointments
        </h2>

        <table
          role="table"
          aria-labelledby="appointments-title"
          className="mt-10 block w-full text-left lg:mt-14"
        >
          <thead role="rowgroup" className="sr-only lg:not-sr-only lg:block">
            <tr role="row" className={`${COLUMNS} lg:pb-4`}>
              {HEADINGS.map((heading) => (
                <th
                  key={heading}
                  role="columnheader"
                  scope="col"
                  className="font-normal text-dusk"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="block border-b border-ink/15">
            {appointments.map((item) => (
              <tr
                key={`${item.years} ${item.place}`}
                role="row"
                data-reveal="rise"
                className={`${COLUMNS} border-t border-ink/15 py-6 lg:items-baseline`}
              >
                <td
                  role="cell"
                  className="font-medium text-eosin-deep tabular-nums"
                >
                  {item.years}
                </td>
                <th
                  role="rowheader"
                  scope="row"
                  className="mt-1.5 text-left font-display text-display-xs font-normal tracking-[-0.022em] text-balance lg:mt-0"
                >
                  {item.post}
                </th>
                <td role="cell" className="mt-1.5 font-medium text-balance lg:mt-0">
                  {item.place}
                </td>
                <td
                  role="cell"
                  className="mt-3 text-base/[1.55] text-pretty text-dusk lg:mt-0"
                >
                  {item.detail}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveals>
    </section>
  );
}
