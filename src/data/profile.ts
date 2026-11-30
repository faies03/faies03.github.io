interface Profile {
  name: string;
  headline: string;
  headshot?: string;
  intro: string;
  interests: string[];
  links: { email: string; github: string; linkedin: string; resume?: string };
  experience: { title: string; organization: string; period: string; summary: string }[];
  programs: { provider: string; date: string; titles: string[] };
  skills: Record<string, string[]>;
  education: { title: string; institution: string; period: string }[];
}

export const profile: Profile = {
  name: 'Muhammed Faies P P',
  headline: 'Python Trainer & MCA Student',
  headshot: '/headshot-cutout.webp',
  intro: 'I’m Muhammed Faies, a Python trainer currently pursuing my MCA at Mar Athanasius College. I’m interested in AI, machine learning, and backend engineering. My projects explore how to turn raw data into clear findings and evaluate models with care.',
  interests: ['AI', 'Machine learning', 'Backend engineering'],
  links: {
    email: 'faiesmhd03@gmail.com',
    github: 'https://github.com/faies03',
    linkedin: 'https://linkedin.com/in/faies03',
  },
  experience: [
    {
      title: 'Python Trainer',
      organization: 'Rotech, Kozhikode',
      period: 'November 2025–April 2026',
      summary: 'Taught core Python, debugging, and problem-solving across multiple batches. Guided students through assignments and projects.',
    },
    {
      title: 'Data Science Research Intern',
      organization: 'Rotech, Kozhikode',
      period: 'June 2024–January 2025',
      summary: 'Worked on data analysis and visualization, identified patterns in datasets, and gathered data through web scraping.',
    },
  ],
  programs: {
    provider: 'Forage',
    date: 'December 2024',
    titles: ['Tata Data Visualisation', 'Accenture Data Analytics and Visualization'],
  },
  skills: {
    Languages: ['Python', 'C', 'SQL'],
    'Data and ML': ['NumPy', 'Pandas', 'Matplotlib', 'Seaborn', 'scikit-learn', 'OpenCV', 'Tableau'],
    'Backend and databases': ['Flask', 'SQLAlchemy', 'MySQL Connector/Python'],
    'Scraping and tools': ['Beautiful Soup', 'API and HTML scraping', 'Git', 'Linux'],
  },
  education: [
    { title: 'Master of Computer Applications (MCA)', institution: 'Mar Athanasius College', period: 'In progress' },
    { title: 'B.Sc. (Hons) in Computer Science', institution: 'Delhi University', period: 'August 2021–May 2024' },
  ],
};
