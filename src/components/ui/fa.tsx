"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import {
  faArrowRight,
  faArrowTrendUp,
  faArrowUp,
  faArrowUpRightFromSquare,
  faBolt,
  faBookOpen,
  faChartLine,
  faCheck,
  faCircleCheck,
  faCirclePlay,
  faCode,
  faCodeBranch,
  faCompass,
  faCube,
  faCubes,
  faDatabase,
  faDiagramProject,
  faFingerprint,
  faGaugeHigh,
  faGlobe,
  faInfinity,
  faKey,
  faLayerGroup,
  faLock,
  faMagnifyingGlass,
  faNetworkWired,
  faPlug,
  faPowerOff,
  faQuoteLeft,
  faRoute,
  faSatelliteDish,
  faScroll,
  faShieldHalved,
  faSitemap,
  faTerminal,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";
import { faGithub, faLinkedin, faXTwitter, faDiscord } from "@fortawesome/free-brands-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

library.add(
  faArrowRight,
  faArrowTrendUp,
  faArrowUp,
  faArrowUpRightFromSquare,
  faBolt,
  faBookOpen,
  faChartLine,
  faCheck,
  faCircleCheck,
  faCirclePlay,
  faCode,
  faCodeBranch,
  faCompass,
  faCube,
  faCubes,
  faDatabase,
  faDiagramProject,
  faFingerprint,
  faGaugeHigh,
  faGlobe,
  faInfinity,
  faKey,
  faLayerGroup,
  faLock,
  faMagnifyingGlass,
  faNetworkWired,
  faPlug,
  faPowerOff,
  faQuoteLeft,
  faRoute,
  faSatelliteDish,
  faScroll,
  faShieldHalved,
  faSitemap,
  faTerminal,
  faWandMagicSparkles,
  faGithub,
  faLinkedin,
  faXTwitter,
  faDiscord,
);

export {
  faArrowRight,
  faArrowTrendUp,
  faArrowUp,
  faArrowUpRightFromSquare,
  faBolt,
  faBookOpen,
  faChartLine,
  faCheck,
  faCircleCheck,
  faCirclePlay,
  faCode,
  faCodeBranch,
  faCompass,
  faCube,
  faCubes,
  faDatabase,
  faDiagramProject,
  faFingerprint,
  faGaugeHigh,
  faGlobe,
  faInfinity,
  faKey,
  faLayerGroup,
  faLock,
  faMagnifyingGlass,
  faNetworkWired,
  faPlug,
  faPowerOff,
  faQuoteLeft,
  faRoute,
  faSatelliteDish,
  faScroll,
  faShieldHalved,
  faSitemap,
  faTerminal,
  faWandMagicSparkles,
  faGithub,
  faLinkedin,
  faXTwitter,
  faDiscord,
};

/** The solid package names this icon `faWandMagicSparkles`; keep the shorter alias. */
export const faSparkles = faWandMagicSparkles;

/** Consistent Font Awesome rendering with fixed width and decorative semantics. */
export function Fa({
  icon,
  className,
  title,
}: {
  icon: IconDefinition;
  className?: string;
  title?: string;
}) {
  if (title) {
    return <FontAwesomeIcon icon={icon} fixedWidth className={className} title={title} />;
  }
  return <FontAwesomeIcon icon={icon} aria-hidden fixedWidth className={className} />;
}
