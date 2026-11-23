/* Order = order on the home page. sections: {t:'text',text} | {t:'image',src,alt,caption} | {t:'row',images:[...]}
   Optional href:'publications/xyz.html' opens a standalone page instead of the built-in reader. */
const PUBS = [
  { id: 'scent',     title: 'scent',     sub: 'smells of calico, etc etc', sections: [] },
  { id: 'backstage', title: 'backstage', sub: 'bts, drama, inside scoop',  sections: [] },
  { id: 'untitled',  title: 'untitled',  sub: '',                          sections: [] },  // #3, not named yet
  { id: 'hands',     title: 'hands',     sub: 'the hands that make this fantasy (technicians, helpers, designers who go onto big names)', sections: [] },
  { id: 'sketches',  title: 'sketches of memory', sub: '',                 sections: [] }
];
