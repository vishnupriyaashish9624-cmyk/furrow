// Shared <ViewTransition> props: pages slide by navigation direction (types set on <Link>)
export const navSlide = {
  enter: { 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'none' },
  exit: { 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'none' },
  default: 'none',
};
// shared-element morph (card image → page hero)
export const morph = { share: 'morph', default: 'none' };
