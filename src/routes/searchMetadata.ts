const pages: Record<string, { description: string; title: string }> = {
  '/': {
    description:
      'Explore counselling and practical support for neurodivergent adults in Worcester and online. Meet our neurodivergent counsellors and find out how to get in touch.',
    title: 'Mental health and neurodiversity support in Worcester',
  },
  '/accessibility': {
    description:
      'Find out about access to our Worcester therapy rooms, website display settings and how to ask for adjustments or report an accessibility issue.',
    title: 'Website and therapy room accessibility',
  },
  '/book-a-discovery-call': {
    description:
      'Find out how to arrange a discovery call with Authentically Us to discuss counselling and practical support for neurodivergent adults.',
    title: 'Book a discovery call',
  },
  '/contact': {
    description:
      'Contact our Worcester practice about counselling or practical support. Send a message, call or email us, and check opening hours and directions.',
    title: 'Contact our Worcester counselling practice',
  },
  '/practical-support': {
    description:
      'Explore ways to manage everyday demands, communicate your needs and understand what a diagnosis or self-discovery means for you.',
    title: 'Practical support for neurodivergent adults',
  },
  '/privacy': {
    description:
      'Read how Authentically Us CIC handles contact details and session records, how long information is kept and how to exercise your privacy rights.',
    title: 'Privacy policy and cookie settings',
  },
  '/resources': {
    description:
      'Free guides for neurodivergent adults on managing money, working with a buddy, getting tasks done, communication, sleep and grounding.',
    title: 'Free wellbeing guides for neurodivergent adults',
  },
  '/resources/body-doubling': {
    description:
      'Try body doubling with a friend or colleague. Plan a short session, agree on boundaries and check in afterwards.',
    title: 'Body doubling and working with a buddy',
  },
  '/resources/breathwork-basics': {
    description:
      'Follow step-by-step instructions for box breathing and 4–7–8 breathing. Adjust the counts and pauses to suit your comfort.',
    title: 'Breathwork basics and breathing exercises',
  },
  '/resources/communication-skills': {
    description:
      'Practise asking for clarity, setting boundaries and checking what you agreed with practical conversation examples.',
    title: 'Communicating your needs clearly',
  },
  '/resources/daily-grounding-techniques': {
    description:
      'Practise grounding by noticing your feet on the floor and using your senses to bring your attention back to the present moment.',
    title: 'Daily grounding techniques using your senses',
  },
  '/resources/gamifying-tasks': {
    description:
      'Turn a task into a short game using visible progress, small challenges and rewards that work for you.',
    title: 'Gamifying everyday tasks',
  },
  '/resources/managing-money': {
    description:
      'Build a short money check-in, track upcoming bills and make a plan for irregular income.',
    title: 'Managing money with a simple weekly routine',
  },
  '/resources/neurodivergence-and-hormones': {
    description:
      'Explore neurodivergence through puberty, pregnancy and menopause, and learn about PMDD and endometriosis.',
    title: 'Neurodivergence and hormonal changes',
  },
  '/resources/neurodivergence-and-masculinity': {
    description:
      'Explore how expectations of men can affect masking, asking for help and expressing emotions, with practical ways to challenge learned rules.',
    title: 'Neurodivergence and masculinity',
  },
  '/resources/neurodivergent-partner': {
    description:
      'Explore practical ways to share everyday responsibilities, communicate during overload and support each other in a relationship.',
    title: 'Living with a neurodivergent partner',
  },
  '/resources/parent-wellbeing': {
    description:
      'Five simple rules for neurodivergent parents of teens. Protect your energy, pause difficult conversations and reconnect after an argument.',
    title: 'Looking after yourself as a neurodivergent parent',
  },
  '/resources/sleep-hygiene-and-wind-down': {
    description:
      'Try two evening routines to help you wind down before bed. Write down tomorrow’s tasks and create a quieter, dimmer space for sleep.',
    title: 'Sleep hygiene and wind-down routines',
  },
  '/resources/somatic-reset': {
    description:
      'Explore simple ways to notice physical sensations through your hands, feet and everyday activities such as taking a shower.',
    title: 'Somatic reset exercises for body awareness',
  },
  '/terms': {
    description:
      'Read the terms for Authentically Us CIC services, including appointment fees, payment options, cancellations and confidentiality.',
    title: 'Terms and conditions for appointments and services',
  },
  '/testimonials': {
    description: 'Read client feedback about psychotherapy and ADHD-focused therapy.',
    title: 'Client testimonials',
  },
  '/therapy': {
    description:
      'Find out how our neurodivergent counsellors work with autistic and ADHD adults and people exploring their identity. Sessions are available in Worcester and online.',
    title: 'Neuro-affirming counselling in Worcester and online',
  },
  '/what-we-do': {
    description:
      'Explore therapy and practical support for neurodivergent adults, alongside workplace training and consultancy for organisations.',
    title: 'Counselling, practical support and workplace services',
  },
  '/where-we-are': {
    description:
      'Find our therapy rooms at Court Farm in Norton, Worcester. See the entrance, parking and directions from Woodbury Lane and Church Lane.',
    title: 'Directions and parking at Court Farm, Worcester',
  },
  '/who-we-are': {
    description:
      'Meet Carolyn Ley and Sarah Conti, the neurodivergent counsellors who founded Authentically Us CIC, and learn about their experience and approach.',
    title: 'Meet our counsellors, Carolyn Ley and Sarah Conti',
  },
  '/workplace-wellbeing': {
    description:
      'Explore neurodiversity training, talks and consultancy for workplaces and services. Learn how to support neurodivergent colleagues and clients.',
    title: 'Neurodiversity training and workplace consultancy',
  },
};

export const pageMetadata = (
  path: string,
  name: string,
  fallbackTitle: string,
  fallbackDescription: string,
) => {
  const page = pages[path];
  const title = page?.title ?? fallbackTitle;
  return {
    description: page?.description ?? fallbackDescription,
    title: path === '/' ? `${name} | ${title}` : `${title} | ${name}`,
  };
};
