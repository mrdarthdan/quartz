import { QuartzComponent, QuartzComponentConstructor } from "./types"

// The bar that links Dan's sites together. The same links belong on each site, so a
// change here also belongs in the blog's header template and in vpages-notes/index.html.
const SITES = [
  { name: "Blog", href: "https://dancrowder.blog/" },
  { name: "Lab Notes", href: "https://notes.crowderlab.net/", current: true },
  { name: "Build Notes", href: "https://darthdan.vpages.site/vpages-notes/" },
  { name: "SatScope", href: "https://satscope.crowderlab.net/" },
]

const SiteBar: QuartzComponent = () => (
  <nav class="site-bar" aria-label="Dan Crowder's sites">
    <span class="site-bar-label">Dan Crowder</span>
    {SITES.map(({ name, href, current }) => (
      <a href={href} aria-current={current ? "true" : undefined} data-no-popover="true">
        {name}
      </a>
    ))}
  </nav>
)

export default (() => SiteBar) satisfies QuartzComponentConstructor
