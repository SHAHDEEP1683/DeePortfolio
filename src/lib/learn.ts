/** Topics shown on /learn. A "live" topic has an interactive module in src/components/learn/modules. */
export type Tone = "green" | "blue" | "yellow" | "purple" | "orange" | "red";

export type Topic = {
  slug: string;
  title: string;
  tagline: string;
  level: "Intermediate" | "Advanced";
  minutes: number;
  tone: Tone;
  status: "live" | "soon";
  tags: string[];
  /** What the learner will see, in order. */
  sections: string[];
  quiz: number;
};

export const topics: Topic[] = [
  {
    slug: "transactions",
    title: "Transactions",
    tagline: "How @Transactional works inside: the proxy, propagation, isolation, rollback rules and the traps that catch everyone.",
    level: "Advanced",
    minutes: 25,
    tone: "green",
    status: "live",
    tags: ["@Transactional", "Propagation", "Isolation"],
    sections: ["ACID", "Without vs with", "Internals", "Propagation playground", "Isolation timeline", "Rollback rules", "Traps"],
    quiz: 12,
  },
  {
    slug: "spring-security",
    title: "Spring Security",
    tagline: "The filter chain, the login flow, a real JWT you can tamper with, URL rules, CSRF and CORS, step by step.",
    level: "Advanced",
    minutes: 30,
    tone: "blue",
    status: "live",
    tags: ["Filter chain", "JWT", "CSRF & CORS"],
    sections: ["Basics", "Without vs with", "Filter chain", "Login flow", "JWT", "Authorization rules", "CSRF & CORS", "Passwords", "Traps"],
    quiz: 13,
  },
  {
    slug: "jpa-hibernate",
    title: "JPA & Hibernate",
    tagline: "Entity lifecycle, the persistence context, lazy loading and the N+1 query problem.",
    level: "Advanced",
    minutes: 25,
    tone: "yellow",
    status: "soon",
    tags: ["Entity states", "Lazy loading", "N+1"],
    sections: [],
    quiz: 0,
  },
  {
    slug: "spring-aop",
    title: "AOP & Proxies",
    tagline: "How @Transactional, @Cacheable and @Async really work: one proxy wrapped around your bean.",
    level: "Intermediate",
    minutes: 15,
    tone: "purple",
    status: "soon",
    tags: ["JDK vs CGLIB", "Advice", "Pointcuts"],
    sections: [],
    quiz: 0,
  },
  {
    slug: "bean-lifecycle",
    title: "Bean Lifecycle",
    tagline: "From component scan to @PreDestroy, including scopes and BeanPostProcessors.",
    level: "Intermediate",
    minutes: 15,
    tone: "orange",
    status: "soon",
    tags: ["Scopes", "@PostConstruct", "Post-processors"],
    sections: [],
    quiz: 0,
  },
  {
    slug: "microservices",
    title: "Microservice Patterns",
    tagline: "Circuit breakers, retries, sagas and messaging when one service goes down.",
    level: "Advanced",
    minutes: 30,
    tone: "red",
    status: "soon",
    tags: ["Resilience4j", "Saga", "RabbitMQ"],
    sections: [],
    quiz: 0,
  },
];

export const liveTopics = topics.filter((t) => t.status === "live");
export const getTopic = (slug: string) => topics.find((t) => t.slug === slug);
