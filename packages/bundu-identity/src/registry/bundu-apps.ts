import {
  BookOpenIcon,
  CalendarIcon,
  CloudSunIcon,
  NewspaperIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  Users,
  type LucideIcon,
} from "./mzizi-icons.js"

/*
 * The one list of Bundu apps, read by this footer, by `app-switcher` and by `AppList` on the profile
 * page, so that an app is named, coloured and linked the same everywhere. It lives here, and not in
 * the switcher, because the switcher is a client component and a server component has to read the
 * list too.
 *
 * An app goes in when people can use it, never before: nobody should tap through to something that
 * is not there. Mzizi is not in it: this list is for the people who use the apps, and Mzizi is not
 * an app.
 */

/** A Bundu app a person can move to. */
export interface BunduApp {
  id: string
  /** The product's name, as it is written. */
  name: string
  href: string
  icon: LucideIcon
  /** The palette tone behind its icon: the brand's own mineral. */
  tone: "cobalt" | "tanzanite" | "malachite" | "terracotta" | "baobab"
  /** "invited" for an app people join only when they are asked in. */
  audience: "everyone" | "invited"
}

export const BUNDU_APPS: readonly BunduApp[] = [
  {
    id: "news",
    name: "Mukoko News",
    href: "https://news.mukoko.com",
    icon: NewspaperIcon,
    tone: "tanzanite",
    audience: "everyone",
  },
  {
    id: "weather",
    name: "Mukoko Weather",
    href: "https://weather.mukoko.com",
    icon: CloudSunIcon,
    tone: "cobalt",
    audience: "everyone",
  },
  {
    id: "events",
    name: "Mukoko Events",
    href: "https://events.mukoko.com",
    icon: CalendarIcon,
    tone: "malachite",
    audience: "everyone",
  },
  {
    id: "kweli",
    name: "Mukoko Kweli",
    href: "https://kweli.mukoko.com",
    icon: ShieldCheckIcon,
    tone: "malachite",
    audience: "everyone",
  },
  {
    id: "lingo",
    name: "Mukoko Lingo",
    href: "https://lingo.mukoko.com",
    icon: BookOpenIcon,
    tone: "cobalt",
    audience: "everyone",
  },
  {
    id: "bushtrade",
    name: "BushTrade",
    href: "https://www.bushtrade.co.zw",
    icon: ShoppingBagIcon,
    tone: "terracotta",
    audience: "everyone",
  },
  {
    id: "bundu-family",
    name: "Bundu Family",
    href: "https://home.bundu.family",
    icon: Users,
    tone: "baobab",
    audience: "invited",
  },
]

/** The apps to show: everyone's, and the invited ones this person belongs to. */
export function bunduAppsFor(memberOf: readonly string[] = []): BunduApp[] {
  return BUNDU_APPS.filter((app) => app.audience === "everyone" || memberOf.includes(app.id))
}
