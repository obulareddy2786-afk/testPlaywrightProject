// Static test data shared by specs. Values reflect the public site as explored.
module.exports = {
  routes: {
    home: '/',
    sectionHow: '/#how',
    sectionFeatures: '/#features',
    sectionContact: '/#contact-us',
  },

  navLabels: ['Tournaments', 'Why RallyTally', 'How it Works', 'Contact Us'],

  // Hash targets each top-nav link is expected to point at.
  navTargets: {
    'Why RallyTally': '#features',
    'How it Works': '#how',
    'Contact Us': '#contact-us',
  },

  contact: {
    email: 'rallytallyscore@gmail.com',
    phone: '9986432541',
  },

  // Strings used for negative / special-character / boundary checks on URLs.
  specialPaths: [
    '/%',                       // malformed percent-encoding
    '/%E0%A4%A',                // truncated UTF-8 sequence
    '/<script>alert(1)</script>',
    '/?q=%27%22%3C%3E%26',      // quotes, angle brackets, ampersand
    '/?q=' + 'a'.repeat(2000),  // very long query boundary
    '/#%E2%9C%93-%F0%9F%8F%B8', // unicode check mark and shuttlecock emoji in hash
    '/#',                       // empty hash
    '/?',                       // empty query
  ],

  unknownPath: '/this-route-does-not-exist-qa-probe',
};
