"use client";

import { useEffect } from "react";
import { stopAll } from "./engine";
import * as transactions from "./modules/transactions";
import * as springSecurity from "./modules/spring-security";
import "./learn-module.css";

const MODULES: Record<string, { html: string; init: () => void }> = {
  transactions,
  "spring-security": springSecurity,
};

/**
 * Mounts one interactive lesson. The markup is static (so it is server-rendered and indexable);
 * init() then wires up the animations, quiz and buttons. Pending animations are cancelled on unmount.
 */
export default function TopicModule({ slug }: { slug: string }) {
  const mod = MODULES[slug];

  useEffect(() => {
    if (!mod) return;
    mod.init();
    return () => stopAll();
  }, [mod]);

  if (!mod) return null;
  return <div className="lm" dangerouslySetInnerHTML={{ __html: mod.html }} />;
}
