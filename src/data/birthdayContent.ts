
export const DEPLOYED_WEBSITE_URL = 'https://vyshhbirthdaywebsite.vercel.app/';

export interface BirthdayPageItem {
  id: string;
  image: string;
  dateLabel?: string;
  heading: string;
  message: string;
  caption?: string;
  alt: string;
  aspectHint?: 'portrait' | 'landscape' | 'auto';
}

export interface BirthdayContentConfig {
  siteTitle: string;
  introWhisper: string;
  friendName: string;
  birthdayTitle: string;
  birthdaySubtitle: string;
  coverTitle: string;
  coverSubtitle: string;
  coverDateLine: string;
  dedication: {
    label: string;
    heading: string;
    message: string;
    from: string;
  };
  pages: BirthdayPageItem[];
  closingNote: {
    label: string;
    heading: string;
    message: string;
    buttonText: string;
  };
  finalMessage: {
    label: string;
    heading: string;
    paragraphs: string[];
    signature: string;
    signOffLabel: string;
  };
  publicUrl: string;
}

export const birthdayContent: BirthdayContentConfig = {
  siteTitle: 'Happy Birthday — A Book Full of Memories',
  introWhisper: 'A little surprise made just for you',

  friendName: 'Vyshh💗',

  birthdayTitle: 'Happy Birthday',
  birthdaySubtitle: 'A little book for someone truly special',

  coverTitle: 'Pages of You',
  coverSubtitle: 'A Little Book Full of Love & Memories',
  coverDateLine: 'Made with love · 2026',

  dedication: {
    label: 'Dear Vyshh',
    heading: 'Before you turn the first page...',
    message:
      'This little book is all about you. Every picture has a memory, and every page has something I want to tell you. Some things are funny, some are emotional, and some I probably should have said a long time ago. So take your time, enjoy every page, and please dont cry too much! 😂❤️',
    from: 'With lots of love, Your Bestie',
  },

  pages: [
    {
      id: 'page-1',
      image: '/assets/image2.jpeg',
      dateLabel: 'Memory 01',
      heading: 'The Story of Us 😂',
      caption: 'Some friendships have their own plot twists!',
      message: `Heyyy birthday girl!

Who would have thought that two people who were once so close would become strangers because of some misunderstandings? We really had our own unexpected story, didn't we? 😂

There were times when I didn't understand how much you cared for me. I failed to notice so many little things, and I wish I had understood them earlier.

But I'm really happy that we got another chance. I guess our friendship wasn't ready to end just like that!

And please, let's not repeat our old drama again! 😂❤️`,
      alt: 'Birthday picture holding a cake with a candle',
      aspectHint: 'landscape',
    },

    {
      id: 'page-2',
      image: '/assets/image1.jpeg',
      dateLabel: 'Memory 02',
      heading: 'Your Crazy Side 😂',
      caption: 'A little drama, a lot of madness!',
      message: `I honestly don't know how to describe you sometimes.

You're sweet one minute, annoying the next, and dramatic almost all the time! 😂

But that's what makes you fun to be around. I love how you can make ordinary moments feel special.

Never lose that crazy side of yours. Life would be so boring without your nonsense!`,
      alt: 'Three-panel studio portrait collage',
      aspectHint: 'portrait',
    },

    {
      id: 'page-3',
      image: '/assets/f86eb107-8324-45df-942d-01bcb3db608d.jpeg',
      dateLabel: 'Memory 03',
      heading: 'Your Beautiful Heart ❤️',
      caption: 'A heart that cares more than words can say.',
      message: `One thing I really want you to know is that you have a beautiful heart.

I may not have understood your care earlier, but now I realise how much your little efforts mean.

You deserve people who notice your efforts, understand your feelings, and care for you just as much as you care for them.

Never think that your kindness goes unnoticed. ❤️`,
      alt: 'Black and white portrait holding a bouquet of flowers',
      aspectHint: 'portrait',
    },

    {
      id: 'page-4',
      image: '/assets/3170feb7-d54e-47b5-9d6d-b2739da97321.jpeg',
      dateLabel: 'Memory 04',
      heading: 'A Little From My Heart 🥹',
      caption: 'Some things are better said, even if they are late.',
      message: `I know things weren't always good between us, and I know I made mistakes too.

I'm genuinely sorry for the times I hurt you or failed to understand you.

Sometimes we realise how much someone means to us only after things go wrong. I wish I had understood your value earlier.

Thank you for giving me another chance and for being a part of my life again.

I really hope we never let small misunderstandings come between us again. ❤️`,
      alt: 'Framed black and white seated portrait',
      aspectHint: 'portrait',
    },

    {
      id: 'page-5',
      image: '/assets/image3.jpeg',
      dateLabel: 'Memory 05',
      heading: 'More Memories To Make! 🫶',
      caption: 'This is just the beginning of our next chapter.',
      message: `We may have missed out on some moments, but I hope we have so many more waiting for us.

More random conversations, more silly jokes, more laughter, more pictures, and maybe a few arguments too. 😂

But this time, let's talk things out instead of letting misunderstandings come between us.

I hope we create memories that we'll laugh about even years from now!`,
      alt: 'Six-panel portrait collage',
      aspectHint: 'portrait',
    },
  ],

  closingNote: {
    label: 'The Final Chapter',
    heading: 'One Last Thing...',
    message:
      `If there is one thing I want you to remember, it is that you are special, you are loved, and you deserve all the happiness in the world. I'm really glad our paths crossed again. And now, one final birthday surprise awaits you! ❤️`,
    buttonText: 'Open Your Birthday Wish',
  },

  finalMessage: {
    label: 'Made Just For You',
    heading: 'Happy Birthday, My Girl! 🎂❤️',
    paragraphs: [
      `I wish you all the happiness in the world. May you achieve everything you dream of, meet good people, enjoy every little moment, and always have reasons to smile.`,
      `I'm really glad that we got another chance to be a part of each other’s lives. I don't know what the future holds, but I hope we continue making beautiful memories together.`,
      `Stay happy, stay crazy, keep smiling, and never stop being yourself. And remember, you're stuck with me now. No escaping! 😂❤️`,
      `Thank you for being you. You will always have a special place in my heart. Lots of love!`,
    ],
    signOffLabel: 'With lots of love,',
    signature: 'Your Bestie ❤️',
  },

  publicUrl: DEPLOYED_WEBSITE_URL,
};
