import royalHeroArtwork from '../assets/images/fia_royal_arch_hero_1796160568837.jpg';
import royalCrestArtwork from '../assets/images/fia_royal_crest_1796160568015.jpg';

const LEGACY_DEFAULT_HERO = '/images/img_fia_hero.jpg';
const LEGACY_DEFAULT_CREST = '/images/ic_fia_emblem_art.jpg';

export function resolveHeroBackdrop(src?: string | null): string {
  const clean = (src ?? '').trim();
  if (!clean || clean === LEGACY_DEFAULT_HERO) {
    return royalHeroArtwork;
  }
  return clean;
}

export function resolvePortalCrest(src?: string | null): string {
  const clean = (src ?? '').trim();
  if (!clean || clean === LEGACY_DEFAULT_CREST) {
    return royalCrestArtwork;
  }
  return clean;
}
