export interface Skill {
  name: string;
  summary: string;
  points: string[];
  repo: string;
  tags: string[];
}

export const skills: Skill[] = [
  {
    name: 'where-to-move',
    summary:
      'Helps anyone, of any nationality, choose a country to move to or to study in. It asks about your passports, money and wishes, ranks the countries, and checks residence routes on official pages.',
    points: [
      'Ranks 199 countries against your own situation, and says why each one is in or out.',
      'Every fact keeps its source and the month it was read.',
      'Your answers stay in a private folder on your computer.',
    ],
    repo: 'https://github.com/YahiaAbusaif/where-to-move',
    tags: ['Claude Code', 'Codex', 'Open source (MIT)'],
  },
];
