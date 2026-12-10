/* The three publications. Order = order on the home page.
   Pages are images rendered from the source files (assets/publication-pages/<id>/01.jpg ...), in original order.
   w/h = pixel size of every page image. cover = page used for the paper fragments (home object + assembly puzzle).
   title/sub are working labels carried over from the previous build (final public titles not yet confirmed). */
const PUBS = [
  { id: 'collective-memory', title: 'backstage', sub: 'bts, drama, inside scoop', pages: 10, w: 2000, h: 1125, cover: 1,
    pdf: 'assets/three_publications/collective-memory.pdf' },            // converted from Presentation (2).pptx
  { id: 'sensory-archive', title: 'scent', sub: 'smells of calico, etc etc', pages: 9, w: 1405, h: 1988, cover: 1,
    pdf: 'assets/three_publications/RESET Show scent piece.pdf' },
  { id: 'sketch-archive', title: 'sketches of memory', sub: '', pages: 5, w: 1403, h: 1984, cover: 1,
    pdf: 'assets/three_publications/sketch/scan_26016677_2026-11-19-15-53-21 (1).pdf' }
];
const pageSrc = (p, n) => `assets/publication-pages/${p.id}/${String(n).padStart(2, '0')}.jpg`;
const coverSrc = p => `assets/publication-previews/${p.id}.jpg`;   // 1200px copy of the cover page
