export const PRIMARY_ARCHETYPES = [
  "Systems Architect", "Applied AI Builder", "Growth Mechanic",
  "Protocol Engineer", "Bio Innovator", "Operator Generalist",
  "Venture Alchemist", "Product Minimalist", "Infrastructure Strategist",
];

export const SECONDARY_TRAITS = [
  "Bootstrapped", "Stealth Mode", "Public Builder",
  "Open Source Heavy", "Ex-FAANG", "First-Time Founder", "Serial Builder",
];

export const ABILITIES = [
  "Capital Catalyst", "Community Multiplier", "Model Summoner",
  "Horizontal Scale", "Acquisition Engine", "Zero-to-One",
  "Protocol Whisperer", "Market Maker", "Stack Optimizer",
];

export const MOMENTUM_OPTIONS = ["Early", "Building", "Scaling", "Established"];
export const FOCUS_OPTIONS = ["Product", "Research", "Infra", "Market", "Community"];
export const MODE_OPTIONS = ["Public", "Stealth", "Enterprise", "Experimental"];
export const STAGE_OPTIONS = ["Idea", "MVP", "Beta", "Live"];
export const LOOKING_FOR_OPTIONS = ["Users", "Co-founder", "Investors", "Hiring", "Feedback"];
export const FRAME_THEMES = ["default", "obsidian", "aurora", "chrome", "ember"];
export const TITLE_TONES = ["Serious", "Playful", "Epic"];

export interface CardData {
  name: string;
  primaryArchetype: string;
  secondaryTrait: string;
  abilities: string[];
  momentum: string;
  focus: string;
  mode: string;
  whatBuilding?: string;
  problemStatement?: string;
  currentStage?: string;
  lookingFor?: string[];
  frameTheme?: string;
  colorAccent?: string;
  titleTone?: string;
  eventBadge?: string;
  shareUrl?: string;
}
