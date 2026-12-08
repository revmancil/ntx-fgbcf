#!/usr/bin/env node
/**
 * Generates supabase/seed/seed-home-content.sql: the home page's
 * pages.content, matching exactly the default text/links already in
 * index.html, so applying it doesn't change anything visually — it just
 * gives the admin portal's schema-driven editor (see
 * admin/src/lib/pageSchemas.ts) something to start from.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = join(__dirname, 'seed-home-content.sql');

const content = [
  {
    id: 'hero', type: 'hero',
    kicker: 'Full Gospel Baptist Church Fellowship Int’l',
    heading_main: 'North Texas',
    heading_highlight: 'State',
    heading_tagline: 'Everybody Is Somebody',
    lead: 'A movement of Full Gospel Baptist churches across Dallas–Fort Worth and North Central Texas — Baptist in doctrine, Spirit‑filled in power, united under State Bishop Gregory L. Drake.',
    button1_label: 'Find a Church', button1_href: 'churches.html',
    button2_label: 'The Fellowship', button2_href: 'fellowship.html',
    video_caption: 'A word from Bishop Gregory L. Drake',
  },
  {
    id: 'stats', type: 'stats',
    churches_label: 'Churches',
    districts_value: '2', districts_label: 'Districts',
    cities_label: 'Cities',
    scripture_text: 'For where two or three are gathered together in my name, there am I in the midst of them.',
    scripture_citation: 'Matthew 18:20',
  },
  {
    id: 'spotlight_intro', type: 'spotlight_intro',
    eyebrow: 'Spotlight',
    heading: 'What’s Happening in North Texas',
    paragraph: 'Upcoming conferences, retreats, and gatherings across the Fellowship and our districts.',
    caption: 'Click any flyer to view it full size. Flyers rotate automatically — hover to pause.',
    button1_label: 'See All Events', button1_href: 'events.html',
    button2_label: 'Submit an Event', button2_href: 'contact.html',
  },
  {
    id: 'posters', type: 'posters',
    items: [
      {
        image: 'images/bishop-drake-ministry.jpg', tag: 'State Bishop', big_text: 'Bishop\nDrake',
        heading: 'Leading North Texas Forward',
        body: 'Meet our State Bishop and the leadership team serving our districts and churches.',
        link_label: 'Meet the Leadership', href: 'leadership.html',
      },
      {
        image: 'images/dallas-skyline.jpg', tag: 'District', big_text: 'Dallas',
        heading: 'Dallas County District',
        body: 'Dallas District Overseer — Vacant',
        link_label: 'View Churches', href: 'churches.html?district=dallas',
      },
      {
        image: 'images/fort-worth-skyline.jpg', tag: 'District', big_text: 'Tarrant',
        heading: 'Tarrant County District',
        body: 'Tarrant District Overseer Elvis L. Bowman',
        link_label: 'View Churches', href: 'churches.html?district=tarrant',
      },
    ],
  },
  {
    id: 'bishop_welcome', type: 'bishop_welcome',
    image: 'images/bishop-drake-official.jpg',
    eyebrow: 'A Word of Welcome',
    heading: 'Bishop Gregory L. Drake',
    role_line: 'State Bishop, North Texas • Senior Pastor, The Jubilee Church, DeSoto',
    paragraph1: 'Welcome to the North Texas State of the Full Gospel Baptist Church Fellowship. We are a family of pastors, leaders, and congregations committed to preaching the full Gospel of Jesus Christ, equipping believers for ministry, and serving our communities with excellence.',
    paragraph2: 'Whether you are looking for a church home, seeking fellowship with like‑minded leaders, or simply want to learn more about who we are — you are somebody, and there is a place for you here.',
    quote: '“Where everybody is somebody, and Jesus Christ is Lord.”',
    button_label: 'Meet Our Leadership', button_href: 'leadership.html',
  },
  {
    id: 'pillars', type: 'pillars',
    background_image: 'images/conference-worship.jpg',
    eyebrow: 'Who We Are',
    heading_line1: 'Baptist in Doctrine.',
    heading_line2: 'Full Gospel in Power.',
    intro_text: 'We embrace the historic Baptist faith while welcoming the full operation of the gifts of the Holy Spirit.',
    intro_link_label: 'Learn more about the Fellowship',
    cards: [
      { image: 'images/the-word.jpg', title: 'The Word', description: 'The Bible is the inspired, infallible Word of God — our foundation for faith, doctrine, and daily living.' },
      { image: 'images/praise-dance.jpg', title: 'The Spirit', description: 'The baptism of the Holy Spirit and the active operation of spiritual gifts in the Church today.' },
      { image: 'images/worship-service.jpg', title: 'Worship', description: 'Liberty in worship — expressive, reverent praise that honors God and invites His presence.' },
      { image: 'images/fellowship-embrace.jpg', title: 'Fellowship', description: 'Pastors and churches walking together in covenant relationship, accountability, and support.' },
      { image: 'images/equipping.jpg', title: 'Equipping', description: 'Training and developing leaders, ministers, and laity for effective ministry in the local church.' },
      { image: 'images/dallas-skyline.jpg', title: 'Community', description: 'Serving North Texas through outreach, compassion, and a visible witness of Christ’s love.' },
    ],
  },
  {
    id: 'districts_intro', type: 'districts_intro',
    eyebrow: 'Our Two Districts',
    heading: 'One State. Two Districts.',
    paragraph: 'The North Texas State is organized into the Dallas County District and the Tarrant County District, each led by a District Overseer.',
  },
  {
    id: 'featured_intro', type: 'featured_intro',
    eyebrow: 'Our Churches',
    heading: 'Find a Church Near You',
    paragraph: 'From DeSoto to Fort Worth, McKinney to Waco — discover the congregations of the North Texas State.',
    button1_label: 'Full Directory', button1_href: 'churches.html',
  },
  {
    id: 'cta', type: 'cta',
    eyebrow: 'Get Connected',
    heading: 'Join the Movement',
    paragraph: 'Are you a pastor or church interested in joining the Full Gospel Baptist Church Fellowship in North Texas? We would love to hear from you.',
    button1_label: 'Contact the State Office', button1_href: 'contact.html',
    button2_label: 'FGBCF International', button2_href: 'https://www.fullgospelbaptist.org',
  },
];

function sqlString(value) {
  return `'${JSON.stringify(value).replace(/'/g, "''")}'`;
}

const sql = `-- One-time seed: sets the home page's pages.content to match exactly
-- what's already in index.html's static HTML, so applying this doesn't
-- change anything visually — it just gives the admin portal's "Home" page
-- editor (Pages & Menu → Home) something to start from.
update public.pages set content = ${sqlString(content)}::jsonb where slug = 'home';
`;

writeFileSync(outPath, sql, 'utf8');
console.log(`Wrote ${outPath}`);
console.log(`${content.length} sections.`);
