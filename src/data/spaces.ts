// Content for the three "Space" pages, which share one template (src/pages/spaces/[space].astro).
// Copy comes from the V3 prototype; where the prototype had placeholder (lorem) text it has been
// replaced with plain descriptions of how the program works, and testimonials use real, attributed
// press quotes (see src/data/press.ts) rather than invented ones.
import type { Stat } from '../components/StatsBar.astro';

export interface Step {
  title: string;
  text: string;
  image: string;
  alt: string;
}
export interface Benefit {
  title: string;
  text: string;
  image: string;
  alt: string;
}
export interface Quote {
  quote: string;
  name: string;
  role: string;
  image?: string;
  url?: string;
}
/** An artist with a public press report of a Yondr phone-free show; `url` is that article. */
export interface Artist {
  name: string;
  url: string;
}
export interface Resource {
  title: string;
  text: string;
  href: string;
  icon: 'download' | 'external' | 'arrow-right';
}

export interface Space {
  slug: 'education' | 'live-events' | 'commercial';
  name: string;
  card: { title: string; text: string; cta: string; image: string; alt: string };
  seo: { title: string; description: string };
  hero: { title: string; intro: string; body: string; image: string; alt: string; position?: string };
  stats: Stat[];
  processIntro: string;
  steps: Step[];
  feature: { lead: string; rest: string; text: string; image: string; alt: string };
  benefits: { title: string; text: string; items: Benefit[] };
  stories: { title: string; text: string; quotes: Quote[]; artists?: Artist[] };
  movement?: { title: string; text: string; cta: { label: string; href: string } };
  resources: {
    title: string;
    text: string;
    items: Resource[];
    feature: { title: string; text: string; image: string; href: string; cta: string };
  };
}

export const spaces: Space[] = [
  {
    slug: 'education',
    name: 'Education',
    card: {
      title: 'Off To Learn',
      text: 'Give students back a classroom where they can just be kids: present, engaged and free from the risks unmanaged phones bring. A program built for the realities of a school building.',
      cta: 'Yondr For Education',
      image: 'library-reading.jpg',
      alt: 'A student lying on a library floor reading a book',
    },
    seo: {
      title: 'Phone-Free Schools',
      description:
        'Yondr is the phone-free program that gives students back a classroom where they can just be kids. Nothing confiscated, and a system schools can run every day.',
    },
    hero: {
      title: 'Off To Learn',
      intro: 'Helping create spaces where kids are free to just be kids.',
      body: 'Yondr is the phone-free program that gives students back a classroom where they can be present, engaged and free from the risks unmanaged phones introduce, without confiscation or disruption to the school day. We are your partners, and you are very much a part of the process.',
      image: 'hero-education.jpg',
      alt: 'A row of colourful school lockers',
    },
    stats: [
      { value: 3, suffix: 'M+', label: 'Students start the day in a Yondr school' },
      { value: 80, suffix: '%', label: 'Less classroom phone use (NBER study)' },
      { value: 50, label: 'U.S. states with Yondr schools' },
      { value: 12, label: 'Years creating phone-free spaces' },
    ],
    processIntro:
      'A daily routine that takes seconds. Every student keeps their phone, nothing is confiscated, and teachers get the classroom back.',
    steps: [
      {
        title: 'Arrive and secure',
        text: 'Students place their phones in their own Yondr pouch as they arrive and close it with one push. No collection bins, no confiscation.',
        image: 'pouch-hands.jpg',
        alt: 'A student holding a Yondr pouch with a phone inside',
      },
      {
        title: 'Keep it with you',
        text: 'Each student keeps their own locked pouch in a bag or pocket all day, so phones stay safe and close by.',
        image: 'backpack-brick.jpg',
        alt: 'A backpack with a Yondr pouch clipped to it',
      },
      {
        title: 'Learn without the pull',
        text: 'With the phone out of the way, students make eye contact, hold a conversation, take social risks and actually learn.',
        image: 'classroom-table.jpg',
        alt: 'Students working together at a classroom table',
      },
      {
        title: 'Unlock at the bell',
        text: 'At the end of the day, students tap their pouch on an unlocking base on the way out and they’re free to use their phones again.',
        image: 'pouch-desk.jpg',
        alt: 'A Yondr pouch resting on a school desk',
      },
    ],
    feature: {
      lead: 'Built For',
      rest: 'Better Learning',
      text: 'Anyone can sell you a pouch. Our program comes with a designated implementation specialist, policy consultation, teacher orientation and training, pouches built for 504/IEP and medical needs, and check-ins through the year. We help you write policies your teachers will actually enforce.',
      image: 'hallway-lockers.jpg',
      alt: 'Students walking down a school hallway lined with lockers',
    },
    benefits: {
      title: 'Present. Protected. Supported.',
      text: 'When the phone’s out of the way, everyone in the building feels the difference.',
      items: [
        {
          title: 'A better school day',
          text: 'A classroom and campus where students are present enough to make eye contact, hold a conversation, sit and listen, and actually learn. Free to grow, to experiment and to just be a kid.',
          image: 'backpack-brick.jpg',
          alt: 'Two students sitting by a brick wall with Yondr pouches',
        },
        {
          title: 'Students and staff protected',
          text: 'Students aren’t recorded without consent in locker rooms, hallways or classrooms. Teachers keep their authority and the trust between students and staff, and the school is protected from the exposure unmanaged recording creates.',
          image: 'classroom-students.jpg',
          alt: 'A full classroom of students facing their teacher',
        },
        {
          title: 'A program that holds',
          text: 'Teachers stop being the phone police. Year one can be hard; year two is when it pays off, and we get you there with training, check-ins and a yearly review.',
          image: 'writing-notebook.jpg',
          alt: 'A student writing by hand in a notebook',
        },
      ],
    },
    stories: {
      title: 'Real Classrooms. Real Stories.',
      text: 'More than 3 million students start the day in a Yondr school. Here’s what educators and reporters are seeing.',
      quotes: [
        {
          quote:
            'No phones means we minimise the risk of cyber-bullying or breaches of child protection during the school day.',
          name: 'Siobhán Foster',
          role: 'De La Salle College, Ireland',
          image: 'educators-pouch.jpg',
        },
        {
          quote: 'The results for us were just a game-changer.',
          name: 'Patricia Shipe',
          role: 'President, Akron Education Association, via Vox',
          url: 'https://www.vox.com/24105235/phones-kids-schools-ban-yondr-pouch-smartphones',
        },
        {
          quote: 'At last this has been taken seriously. Thank you.',
          name: 'Students at Ashford School',
          role: 'As reported by the BBC',
          url: 'https://www.bbc.com/news/uk-england-kent-67641448',
        },
        {
          quote:
            'Our whole perspective is that it’s not taking something away from students, it’s giving them something back.',
          name: 'Graham Dugoni',
          role: 'Founder & CEO, Yondr, to CBS News',
          url: 'https://www.cbsnews.com/news/yondr-pouches-school-cell-phone-ban/',
        },
      ],
    },
    movement: {
      title: 'Leading The Way',
      text: 'More and more schools and states are choosing phone-free days. See where your state stands, and how we help schools put a new law into practice.',
      cta: { label: 'School Phone Bans', href: '/school-phone-bans' },
    },
    resources: {
      title: 'Unlock What’s Possible',
      text: 'Funding, policy and planning are the hard part. These guides help with the first steps, and our team is here for the rest.',
      items: [
        {
          title: 'Funding Guide',
          text: 'Step-by-step help paying for a phone-free program.',
          href: '/funding',
          icon: 'download',
        },
        {
          title: 'School Phone Bans',
          text: 'Where every state stands on phones in schools.',
          href: '/school-phone-bans',
          icon: 'arrow-right',
        },
        {
          title: 'The Research',
          text: 'What new studies show about phone-free schools.',
          href: '/blog/nber-research-yondr-phone-free-schools-outcomes',
          icon: 'arrow-right',
        },
        {
          title: 'Education FAQ',
          text: 'Medical needs, emergencies, and more.',
          href: '/faq#education',
          icon: 'arrow-right',
        },
      ],
      feature: {
        title: 'Talk To Our Education Team',
        text: 'A plan for your school or district, from first pilot to full rollout and the years after.',
        image: 'teacher-students.jpg',
        href: '/get-started?space=education',
        cta: 'Get Started',
      },
    },
  },
  {
    slug: 'live-events',
    name: 'Live Events',
    card: {
      title: 'Off To Experience',
      text: 'Protect the live moment and the people creating it. Phone-free shows where fans are fully in it, without pat-downs, confiscation or friction at the door.',
      cta: 'Yondr For Live Events',
      image: 'band-stage.jpg',
      alt: 'A band performing on a small stage',
    },
    seo: {
      title: 'Phone-Free Live Events',
      description:
        'Yondr protects the live moment: phone-free concerts, comedy and events where fans are fully in it and nothing leaks. No confiscation, no friction.',
    },
    hero: {
      title: 'Off To Experience',
      intro: 'It’s just a better show.',
      body: 'A room where the audience is fully in it: free to laugh, cry, dance and be seen trying, without watching the show through a screen. Yondr protects that moment, and the people creating it, show after show, without pat-downs, confiscation or friction at the door.',
      image: 'hero-live.jpg',
      alt: 'Friends around a bar table with a Yondr pouch beside their drinks',
    },
    stats: [
      { value: 20, suffix: 'M+', label: 'Phones secured at Yondr events' },
      { value: 10000, display: '10,000+', label: 'Phone-free events' },
      { value: 12, label: 'Years creating phone-free spaces' },
    ],
    processIntro:
      'Fast at the door, invisible during the show, quick on the way out. Every phone stays with its owner.',
    steps: [
      {
        title: 'Pouch at the door',
        text: 'Staff hand each guest a pouch at entry. Phones go in and lock with one push, adding just seconds to the line.',
        image: 'cocktail-pouch.jpg',
        alt: 'A guest with a Yondr pouch at a bar',
      },
      {
        title: 'Keep it with you',
        text: 'Guests keep their own phone the whole night. Nothing is handed over or confiscated.',
        image: 'man-laughing.jpg',
        alt: 'A man laughing during a night out',
      },
      {
        title: 'Phone Use Areas',
        text: 'Need to check in? Step into a designated Phone Use Area, unlock, and lock up again before heading back in.',
        image: 'bar-friends.jpg',
        alt: 'Friends laughing together at a table',
      },
      {
        title: 'Unlock on the way out',
        text: 'Unlocking bases at the exits open pouches in a second, and staff collect them as guests leave.',
        image: 'band-stage.jpg',
        alt: 'A guitarist and drummer performing on stage',
      },
    ],
    feature: {
      lead: 'Making',
      rest: 'Memories Count',
      text: 'From a 200-capacity club to an arena, we bring a turnkey, white-glove experience: daily logistics and crowd-flow planning, policy consultation and ticket support, so nothing falls on your own staff.',
      image: 'bar-friends.jpg',
      alt: 'Friends laughing around a table at a phone-free bar',
    },
    benefits: {
      title: 'You Had To Be There',
      text: 'When the phone’s away, everyone in the room feels it: on stage, in the crowd and at the door.',
      items: [
        {
          title: 'A better show',
          text: 'No glowing screens, no flashes. A room fully tuned in to the stage, free to laugh, cry and dance, and a night people describe as “you had to be there.”',
          image: 'comedian.jpg',
          alt: 'A comedian performing with a microphone',
        },
        {
          title: 'Artists and audiences protected',
          text: 'Unreleased songs, new material and vulnerable moments stay in the room until the artist is ready. Fans’ reactions and their night out stay private, and the artist decides what goes online.',
          image: 'cocktail-pouch.jpg',
          alt: 'A bartender serving a drink next to a Yondr pouch',
        },
        {
          title: 'Fast at the door',
          text: 'Pouching takes seconds per guest and unlocking takes even less. Crowd-flow planning, trained staff and clear signage keep the line moving, show after show.',
          image: 'party-dance.jpg',
          alt: 'Two women dancing at a party',
        },
      ],
    },
    stories: {
      title: 'Real Experiences Enjoyed',
      text: 'Some of the biggest names in entertainment trust Yondr with their shows. Here’s what audiences and the press say about going phone-free.',
      quotes: [
        {
          quote:
            'It’s not just about not having your phone… it’s actually about what happens to everybody when everyone is truly there with the people in the room and not somewhere else.',
          name: 'The Washington Post',
          role: 'On the magic of a phone-free party',
          image: 'party-dance.jpg',
          url: 'https://wapo.st/4iwcmM2',
        },
        {
          quote:
            'A phone-free bar brought me an experience I rarely have, total disconnection… I walked away feeling more connected than ever.',
          name: 'A patron in Charlotte',
          role: 'As told to Axios',
          image: 'bar-lamp.jpg',
          url: 'https://www.axios.com/2026/04/05/phone-free-restaurants-bars-bans-restrictions-offline',
        },
        {
          quote:
            'Once you’ve been at a show where no one is holding up a screen, you understand what’s been missing.',
          name: 'Graham Dugoni',
          role: 'Founder & CEO, Yondr, to CNN',
          image: 'hero-blog.jpg',
          url: 'https://www.cnn.com/world/no-phones-concert-crowds-harry-styles-spc',
        },
        {
          quote: 'How phone-locking service Yondr is looking to put concertgoers’ focus back on the music',
          name: 'Rolling Stone, 2018',
          role: 'Artists to Fans: Put Your Phones Away!',
          image: 'band-stage.jpg',
          url: 'https://www.rollingstone.com/music/music-features/artists-to-fans-put-your-phones-away-202263/',
        },
      ],
      artists: [
        {
          name: 'Phoebe Bridgers',
          url: 'https://www.rollingstone.com/music/music-news/phoebe-bridgers-2026-tour-dates-1235571770/',
        },
        {
          name: 'Paul McCartney',
          url: 'https://www.ticketnews.com/2025/09/paul-mccartney-plans-phone-free-show-santa-barbara-bowl',
        },
        {
          name: 'Madonna',
          url: 'https://www.cbsnews.com/losangeles/news/wanna-see-madonna-live-leave-your-cell-phone-at-the-door/',
        },
        {
          name: 'Lady Gaga',
          url: 'https://lancasteronline.com/features/entertainment/we-saw-tony-bennett-and-lady-gaga-at-radio-city-heres-how-yondr-pouches-affected/article_96643288-f927-11eb-931a-5f34744938ea.html',
        },
      ],
    },
    resources: {
      title: 'Resources For Live Events',
      text: 'Planning a phone-free show? We work out the logistics with you, from the first conversation to the last night of the tour.',
      items: [
        {
          title: 'How Phone-Free Events Work',
          text: 'Concerts, comedy, weddings and launches.',
          href: '/blog/how-phone-free-events-work-concerts-comedy-weddings-and-launches',
          icon: 'arrow-right',
        },
        {
          title: 'Phone-Free Concerts',
          text: 'Options for venues and tours in 2026.',
          href: '/blog/best-phone-free-solutions-for-concerts-2026',
          icon: 'arrow-right',
        },
        {
          title: 'Live Events FAQ',
          text: 'Tickets, emergencies, Phone Use Areas.',
          href: '/faq#live-events',
          icon: 'arrow-right',
        },
        {
          title: 'Press Coverage',
          text: 'Phone-free shows in the news.',
          href: '/press',
          icon: 'arrow-right',
        },
      ],
      feature: {
        title: 'Plan Your Phone-Free Show',
        text: 'Tours, residencies, one-off events and private parties.',
        image: 'street-friends.jpg',
        href: '/get-started?space=live-events',
        cta: 'Get Started',
      },
    },
  },
  {
    slug: 'commercial',
    name: 'Commercial',
    card: {
      title: 'Off To Work',
      text: 'Some moments deserve everyone’s full attention. We help workplaces, courthouses and productions create phone-free spaces where people can focus and speak openly.',
      cta: 'Yondr For Work',
      image: 'desk-hands.jpg',
      alt: 'Hands working over papers on a desk',
    },
    seo: {
      title: 'Phone-Free Workplaces & Courts',
      description:
        'Yondr helps workplaces, courthouses and productions create phone-free spaces where people focus, speak openly and keep sensitive moments private.',
    },
    hero: {
      title: 'Off To Work',
      intro: 'For the moments that deserve full attention.',
      body: 'Some rooms work best when everyone is fully there: a meeting, a hearing, a set. Yondr helps you create phone-free spaces where people focus, speak openly and keep what happens in the room private. Everyone keeps their phone.',
      image: 'hero-commercial.jpg',
      alt: 'A team meeting around a dark table with notebooks and glasses',
    },
    stats: [
      { value: 20, suffix: 'M+', label: 'Phones secured across 10,000+ events' },
      { value: 48, label: 'Countries' },
      { value: 12, label: 'Years creating phone-free spaces' },
    ],
    processIntro: 'Secure devices at the entrance and keep sensitive spaces sensitive.',
    steps: [
      {
        title: 'Secure at entry',
        text: 'Employees, visitors or jurors lock their phones in a pouch at the door or at security screening.',
        image: 'desk-hands.jpg',
        alt: 'A person signing paperwork at a desk',
      },
      {
        title: 'Phones stay with people',
        text: 'Nobody hands their device to a stranger. People keep their own phone, locked, for the duration.',
        image: 'office-suits.jpg',
        alt: 'Two colleagues in suits reviewing documents',
      },
      {
        title: 'Focus and confidentiality',
        text: 'No cameras or recorders in the room means candid conversations and protected information.',
        image: 'office-women.jpg',
        alt: 'Colleagues talking in an office kitchen',
      },
      {
        title: 'Unlock when you leave',
        text: 'Pouches open at unlocking stations on the way out, so the process adds almost no time to the day.',
        image: 'office-printer.jpg',
        alt: 'A person using an office printer',
      },
    ],
    feature: {
      lead: 'Made To Work',
      rest: 'With You',
      text: 'Every space is different, so we plan it with you: how people arrive, where phones are unlocked and what happens in between. Simple for your team, clear for everyone who walks in.',
      image: 'office-writing.jpg',
      alt: 'A person writing in a notebook at a desk',
    },
    benefits: {
      title: 'Full Attention, Fully Protected',
      text: 'When the phones are away, people listen, speak openly and get more done together.',
      items: [
        {
          title: 'Everyone fully in the room',
          text: 'Meetings stay on track, conversations go deeper, and customers get your team’s full attention.',
          image: 'desk-hands.jpg',
          alt: 'Hands over a desk covered in documents',
        },
        {
          title: 'Sensitive information protected',
          text: 'No cameras or recorders in the room. Confidential conversations, client privacy and intellectual property stay where they belong.',
          image: 'office-women.jpg',
          alt: 'Two colleagues talking in an office',
        },
        {
          title: 'A process that holds',
          text: 'A consistent, visible routine at the door replaces ad-hoc rules, sign-in sheets and lockers.',
          image: 'sticky-notes.jpg',
          alt: 'Sticky notes on a glass wall',
        },
      ],
    },
    stories: {
      title: 'The Trusted Choice For Better Business',
      text: 'Courts, studios and businesses of every size choose Yondr to limit cell phone use. Here’s what the press has reported.',
      quotes: [
        {
          quote:
            'From 25,000 locked phones in 2015 to over 10 million expected users in 2024, Yondr’s simple pouch solution is transforming schools, venues and courtrooms.',
          name: 'The Wall Street Journal',
          role: 'What Does It Take to Stop Checking Your Phone? A Bag With a Lock',
          url: 'https://www.wsj.com/tech/personal-tech/tech-addiction-solution-yondr-phones-1c5629f8',
        },
        {
          quote:
            'Graham Dugoni, who founded Yondr in 2014, lamented that many people still have difficulty figuring out how to “be a human in the world with a computer in your pocket.”',
          name: 'The New York Times',
          role: 'On phone-free Broadway productions',
          url: 'https://www.nytimes.com/2022/06/01/arts/broadway-nudity-phone-cameras.html',
        },
      ],
    },
    resources: {
      title: 'Resources For Institutions',
      text: 'Planning a phone-free workplace, courthouse or production? We’ll work it out with you.',
      items: [
        {
          title: 'Commercial FAQ',
          text: 'Courts, offices and sensitive sites.',
          href: '/faq#commercial',
          icon: 'arrow-right',
        },
        {
          title: 'How It Works',
          text: 'The pouch, the base, the routine.',
          href: '/how-it-works',
          icon: 'arrow-right',
        },
        {
          title: 'Our Story',
          text: 'A decade of phone-free spaces.',
          href: '/timeline',
          icon: 'arrow-right',
        },
        { title: 'Press Coverage', text: 'Yondr in the news.', href: '/press', icon: 'arrow-right' },
      ],
      feature: {
        title: 'Secure Your Space',
        text: 'Offices, courthouses, productions and hospitality.',
        image: 'paperclips.jpg',
        href: '/get-started?space=commercial',
        cta: 'Get Started',
      },
    },
  },
];

export const getSpace = (slug: Space['slug']) => spaces.find((s) => s.slug === slug)!;
