/**
 * Scrolls to a project card. The cards are sticky, so their on-screen position
 * moves; the target is worked out from the list and the cards above it instead.
 */
export function scrollToProject(number: string) {
  const card = document.getElementById(`project-${number}`);
  const list = card?.parentElement;
  if (!card || !list) return;

  const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
  let top = list.getBoundingClientRect().top + window.scrollY;
  for (const sibling of Array.from(list.children) as HTMLElement[]) {
    if (sibling === card) break;
    top += sibling.offsetHeight + gap;
  }
  window.scrollTo({ top: top - (parseFloat(getComputedStyle(card).top) || 0), behavior: 'smooth' });
}
