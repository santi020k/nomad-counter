export const en = {
  shell: {
    archiveNotice: 'Nomad Counter is an archived project by Santiago Molina.',
    archiveLink: 'Visit santi020k.com',
    counting: 'How it counts',
    faq: 'Questions',
    footerAbout: 'A travel-day counter, retired in 2026 and kept for its design and history.',
    footerBuiltBy: 'Built by',
    footerMeta: 'About this site',
    footerRights: 'Keep your own records, and confirm rules with a qualified advisor.',
    history: 'Project history',
    language: 'Language',
    main: 'Main',
    privacy: 'Privacy',
    skip: 'Skip to content',
    source: 'Source code on GitHub',
    stats: 'Past statistics',
    terms: 'Terms',
    theme: 'Dark theme'
  },
  home: {
    title: 'Track your days abroad',
    lead: 'Log your trips and see how many days you spent in each country. Your trips stay in this browser.',
    status:
      'The counter still works. Accounts, sync and live statistics ended when the project retired in October 2026.',
    counting: {
      title: 'How it counts',
      example: {
        caption:
          'Two stays that share a travel day. Portugal counts 4 days, Spain counts 4 days, and March 6 counts in both.',
        first: 'Portugal',
        second: 'Spain',
        month: 'March',
        firstDays: 'March 3 to 6, 4 days',
        secondDays: 'March 6 to 9, 4 days'
      },
      rules: [
        {
          title: 'Entry and exit days both count',
          body: 'Any calendar day you spend in a country counts as one full day there, even if you only land or leave.'
        },
        {
          title: 'Each day counts once per country',
          body: 'If two trips to the same country overlap, the shared days are counted a single time.'
        },
        {
          title: 'One year or the last 365 days',
          body: 'Trips are cut at the edges of the period you choose. Leap years have 366 days, and so does the counter.'
        },
        {
          title: 'Dates only, no clock',
          body: 'A trip is a pair of calendar dates. Time zones and clock changes never add or remove a day.'
        }
      ]
    },
    history: {
      title: 'A clearer picture of time spent abroad',
      body: 'Nomad Counter was a personal tool for people who move between countries and want to know how close they are to a residency threshold. It put a travel log, country thresholds and inclusive day counts on one page. You could use it without an account, and sign in with an email code if you wanted your trips on more than one device.',
      events: [
        { date: '2023-09', label: 'September 2023', body: 'First version, built with Astro and Supabase.' },
        {
          date: '2026-04',
          label: 'April 2026',
          body: 'Rebuilt on Cloudflare, with an API and a database for optional account sync.'
        },
        {
          date: '2026-10-07',
          label: 'October 7, 2026',
          body: 'Retired. The API was turned off and the account database was deleted. The counter kept working in the browser.'
        }
      ],
      imageAlt: 'Original Nomad Counter interface with an empty country summary, travel log and trip form',
      imageCaption: 'The original interface, before the first trip. This is a picture of the old app.',
      source: 'View the source code',
      stats: 'Past statistics'
    },
    faq: {
      title: 'Questions',
      items: [
        {
          question: 'Why 183 days?',
          answer:
            'Many countries look at roughly half a year when they decide who is a tax resident, so the counter starts there. It is a common signal, not a universal rule. Other limits exist, such as 90 days in any 180, and some rules do not count days at all. Set the threshold that applies to you. This counter is a tracking aid. It cannot tell you where you are a tax resident.'
        },
        {
          question: 'Where are my trips saved?',
          answer:
            'In this browser, on this device. They are not sent anywhere. Clearing the browser’s site data deletes them, so export a CSV if you want a copy.'
        },
        {
          question: 'I used the original app. Are my trips still here?',
          answer:
            'Trips you saved without signing in are still read from this browser. Trips that were only in an account are gone, because the account database was deleted when the project retired.'
        },
        {
          question: 'Can I move my trips to another browser?',
          answer:
            'Yes. Export a CSV here and import it there. Importing the same file twice does not duplicate trips. Country thresholds are not part of the file, so set those again.'
        },
        {
          question: 'Will it be updated?',
          answer:
            'No new features are planned. The source code is public under the MIT license, so you can run or change your own copy.'
        }
      ]
    }
  },
  legal: {
    note: 'Archive notice added October 7, 2026. Last updated December 24, 2026.',
    privacyTitle: 'Privacy policy',
    privacyLead: 'The counter keeps your trips in your browser and sends them nowhere. There are no accounts.',
    termsTitle: 'Terms of use',
    termsLead: 'The counter is a free tracking aid from a retired project. It is not professional advice.'
  },
  stats: {
    title: 'Past statistics',
    lead: 'The live statistics ended when Nomad Counter retired. This address stays as part of the project history.',
    endedTitle: 'Live statistics have ended',
    endedBody:
      'This page used to show how many trips, countries and calendar days people had saved to their accounts. The account database has been deleted, so those numbers are no longer available. No historical totals are presented here.',
    nextTitle: 'What you can still see',
    counter: 'Count your own days in the browser',
    history: 'Read the project history',
    source: 'Browse the archived source code'
  },
  notFound: {
    title: 'Page not found',
    body: 'There is nothing at this address. The counter and the project history are on the home page.',
    home: 'Go to the counter'
  }
}

export type Copy = typeof en
