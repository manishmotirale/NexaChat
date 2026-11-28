export type WelcomeTabIconKey = "sparkles" | "compass" | "code" | "learn";

export interface WelcomeTabItem {
  tabName: string;
  iconKey: WelcomeTabIconKey;
  messages: string[];
}

export const CHAT_TAB_MESSAGES: WelcomeTabItem[] = [
  {
    tabName: "Create",
    iconKey: "sparkles",
    messages: [
      "Write a motivational LinkedIn post about landing your first internship",
      "Create a startup idea that solves a real-world student problem",
      "Draft a professional email requesting an internship opportunity",
      "Generate a week's worth of Instagram content ideas for a tech creator",
    ],
  },
  {
    tabName: "Explore",
    iconKey: "compass",
    messages: [
      "Summarize today's biggest AI news in under 2 minutes",
      "Compare ChatGPT, Claude, Gemini, and Grok side-by-side",
      "Top 10 highest-paying software engineering jobs in 2026",
      "Explain the latest trends in web development",
    ],
  },
  {
    tabName: "Code",
    iconKey: "code",
    messages: [
      "Build a full-stack authentication system using Next.js and Better Auth",
      "Optimize a React component for high performance rendering",
      "Explain closures in JavaScript with practical real-world examples",
      "Convert a JavaScript REST API function into TypeScript",
    ],
  },
  {
    tabName: "Learn",
    iconKey: "learn",
    messages: [
      "Teach me SQL from beginner to advanced with interactive queries",
      "Explain system design principles for technical interviews",
      "Create a 30-day roadmap to master Data Structures and Algorithms",
      "How does Retrieval-Augmented Generation (RAG) work under the hood?",
    ],
  },
];