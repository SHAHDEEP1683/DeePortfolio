"use client";

import React, { useState, useRef, useEffect } from 'react';
import { personalData, skillGroups, projects, experience, education } from '@/lib/data';
import { Mail, Github, Smartphone, Linkedin, MessageCircle, Instagram } from 'lucide-react';

const commands: { [key: string]: string } = {
  'help': 'Show this help message',
  'about': 'Who I am and what I build',
  'whoami': 'One-line intro',
  'skills': 'My tech stack, by area',
  'experience': 'My work journey',
  'projects': 'Show project list',
  'education': 'My degrees',
  'contact': 'How to reach me',
  'nativeplace': 'Show my native place.',
  'clear': 'Clear the terminal screen',
};

/** closest command for a typo (edit distance), so "skils" suggests "skills" */
const suggest = (input: string) => {
  const d = (a: string, b: string) => {
    const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  };
  let best = '', score = Infinity;
  for (const c of Object.keys(commands)) { const s = d(input, c); if (s < score) { score = s; best = c; } }
  return score <= 2 ? best : '';
};

const current = experience[0];
const companyName = current.company.replace(' Pvt. Ltd.', '');
const wa = personalData.phone.replace(/\D/g, '');

const asciiArt = `
██████╗ ███████╗███████╗██████╗        ██╗ █████╗ ██╗███╗   ██╗
██╔══██╗██╔════╝██╔════╝██╔══██╗       ██║██╔══██╗██║████╗  ██║
██║  ██║█████╗  █████╗  ██████╔╝       ██║███████║██║██╔██╗ ██║
██║  ██║██╔══╝  ██╔══╝  ██╔═══╝   ██   ██║██╔══██║██║██║╚██╗██║
██████╔╝███████╗███████╗██║       ╚█████╔╝██║  ██║██║██║ ╚████║
╚═════╝ ╚══════╝╚══════╝╚═╝        ╚════╝ ╚═╝  ╚═╝╚═╝╚═╝  ╚═══╝
`;

/** The ASCII banner on every screen size; on phones the font shrinks with the width so it fits. */
const Banner = () => <pre className="terminal-banner text-accent">{asciiArt}</pre>;

const Terminal = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState<{ command: string, result: React.ReactNode }[]>(() => [
    { 
      command: '', 
      result: (
        <>
          <Banner />
        </>
      ) 
    },
    { command: '', result: <p>Welcome to Deep Terminal! Type <span className="text-accent">'help'</span> to see available commands.</p>}
  ]);
  const [history, setHistory] = useState<string[]>([]);
  const [used, setUsed] = useState(false); // has any command been run yet?
  // grey inline suggestion: "help" on a fresh terminal, otherwise the command that matches what is typed
  const typed = input.toLowerCase();
  const match = typed ? Object.keys(commands).find((c) => c.startsWith(typed) && c !== typed) : undefined;
  const ghost = typed ? (match ?? '') : used ? '' : 'help';
  const [historyIndex, setHistoryIndex] = useState(-1);
  const terminalBodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isInitialMount = useRef(true);

  const scrollToBottom = () => {
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    }
  };

  const executeCommand = async (command: string) => {
    const cmd = command.trim().toLowerCase();
    const guess = cmd ? suggest(cmd) : '';
    let result: React.ReactNode = cmd ? (
      <p>
        Command not found: {command.trim()}.{' '}
        {guess ? <>Did you mean <span className="text-accent">&apos;{guess}&apos;</span>? </> : null}
        Type <span className="text-accent">&apos;help&apos;</span> for a list of commands.
      </p>
    ) : '';

    if (cmd === 'help') {
      result = (
        <div className="font-code text-sm sm:text-base">
          <p className="text-primary">Available commands:</p>
          <ul className="list-inside list-none">
            {Object.entries(commands).map(([cmd, desc]) => (
              <li key={cmd}>
                <span className="text-accent">{cmd.padEnd(12, ' ')}</span>- {desc}
              </li>
            ))}
          </ul>
        </div>
      );
    } else if (cmd === 'about') {
      result = (
        <div className="text-sm sm:text-base">
          <p className="font-headline text-lg text-primary">Deep Shah</p>
          <p>
            I&apos;m Deep Shah, a {current.role} at {companyName}, specializing in Java, Spring Boot, REST API development,
            event-driven architectures, and AWS deployments using Terraform. I focus on building scalable, reliable backend
            systems and seamless payment and booking workflows.
          </p>
          <p className="mt-2">Try <span className="text-accent">skills</span>, <span className="text-accent">experience</span> or <span className="text-accent">projects</span>.</p>
        </div>
      );
    } else if (cmd === 'whoami') {
      result = <p className="text-sm sm:text-base">deep · {current.role.toLowerCase()} @ {companyName.toLowerCase()} · java / spring boot / aws</p>;
    } else if (cmd === 'skills') {
      result = (
        <div className="text-sm sm:text-base space-y-1">
          {skillGroups.map((g) => (
            <p key={g.title}><strong className="text-accent">{g.title}:</strong> {g.skills.join(', ')}</p>
          ))}
        </div>
      );
    } else if (cmd === 'experience') {
      result = (
        <div className="text-sm sm:text-base space-y-2">
          {experience.map((job) => (
            <div key={job.company}>
              <p className="text-primary font-semibold">{job.role} <span className="text-accent">@</span> {job.company}</p>
              <p className="opacity-70">{job.duration}</p>
            </div>
          ))}
        </div>
      );
    } else if (cmd === 'education') {
      result = (
        <div className="text-sm sm:text-base space-y-2">
          {education.map((e) => (
            <div key={e.degree}>
              <p className="text-primary font-semibold">{e.degree}</p>
              <p>{e.university} · <span className="opacity-70">{e.duration} · {e.location}</span></p>
            </div>
          ))}
        </div>
      );
    } else if (cmd === 'projects') {
      result = (
        <div className="text-sm sm:text-base">
          {projects.map((p, i) => (
            <div key={i} className="mb-2">
              <p className="font-headline text-md text-primary">{p.title}</p>
              <p>{p.description}</p>
              <p><strong className="text-accent">Tech:</strong> {p.tech.join(', ')}</p>
            </div>
          ))}
        </div>
      );
    } else if (cmd === 'contact') {
        result = (
            <div className="flex flex-col gap-2 text-sm sm:text-base">
                <a href={`mailto:${personalData.email}`} className="flex items-center gap-2 hover:text-accent">
                  <Mail size={16} /> {personalData.email}
                </a>
                <a href={personalData.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-accent"><Linkedin size={16} /> LinkedIn</a>
                <a href={personalData.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-accent"><Github size={16} /> GitHub Profile</a>
                <a href={personalData.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-accent"><Instagram size={16} /> Instagram</a>
                <a href={`https://wa.me/${wa}?text=${encodeURIComponent("Hello Deep, I'm contacting you from your portfolio.")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-accent"><MessageCircle size={16} /> WhatsApp</a>
                <a href={`tel:+${wa}`} className="flex items-center gap-2 hover:text-accent"><Smartphone size={16} /> {personalData.phone}</a>
            </div>
        )
    } else if (cmd === 'nativeplace') {
        result = <p className="text-sm sm:text-base">Amreli, Gujarat.</p>;
    }

    setOutput(prev => [...prev, { command, result }]);
    if (cmd && cmd !== 'clear') {
      setHistory(prev => [command, ...prev]);
    }
    setHistoryIndex(-1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const commandToExecute = input;
    setInput('');
    if (commandToExecute.trim()) setUsed(true);
    if (commandToExecute.trim().toLowerCase() === 'clear') {
        setOutput([{ command: '', result: <Banner /> }]);
    } else {
        await executeCommand(commandToExecute);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (history.length > 0 && historyIndex < history.length - 1) {
            const newIndex = historyIndex + 1;
            setHistoryIndex(newIndex);
            setInput(history[newIndex]);
        }
    } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIndex > 0) {
            const newIndex = historyIndex - 1;
            setHistoryIndex(newIndex);
            setInput(history[newIndex]);
        } else if (historyIndex === 0) {
            setHistoryIndex(-1);
            setInput('');
        }
    } else if (e.key === 'Tab') {
        e.preventDefault();
        if (ghost) setInput(ghost);
    } else if (e.key === 'ArrowRight' && ghost) {
        const el = e.currentTarget;
        if (el.selectionStart === input.length) { e.preventDefault(); setInput(ghost); }
    }
  };

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
    } else {
      scrollToBottom();
    }
  }, [output]);
  

  return (
    <div 
        className="term rounded-lg bg-[#282c34] text-white shadow-lg text-sm sm:text-base"
        onClick={() => inputRef.current?.focus({ preventScroll: true })}
    >
        <div className="flex items-center p-3 bg-[#21252b] rounded-t-lg">
            <div className="flex space-x-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <div className="flex-1 text-center text-sm font-sans text-gray-400">
                {'>_'} deep-shah-portfolio
            </div>
        </div>
        <div ref={terminalBodyRef} className="p-4 font-code h-96 overflow-y-auto" >
            {output.map((line, index) => (
            <div key={index} className="mb-2">
                {line.command && (
                  <p className="flex items-center">
                    <span className="text-accent mr-2">
                      <span className="hidden sm:inline">user@deepverse:~$</span>
                      <span className="sm:hidden">deep:~$</span>
                    </span>{" "}
                    {line.command}
                  </p>
                )}
                <div>{line.result}</div>
            </div>
            ))}

            <form onSubmit={handleSubmit} className="flex items-center">
                <span className="text-accent mr-2">
                  <span className="hidden sm:inline">user@deepverse:~$</span>
                  <span className="sm:hidden">deep:~$</span>
                </span>
                <span className="term-input">
                  {/* grey ghost completion, drawn under the transparent input in the same monospace font */}
                  <span className="term-ghost" aria-hidden="true">
                    <span className="invisible">{input}</span>
                    <span className="term-ghost__rest">{ghost.slice(input.length)}</span>
                    {ghost && <kbd className="term-ghost__key">Tab</kbd>}
                  </span>
                  <input
                      ref={inputRef}
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      aria-label="Terminal command"
                      autoComplete="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      className="bg-transparent border-none focus:ring-0 focus:outline-none w-full font-code p-0 text-sm sm:text-base"
                  />
                </span>
            </form>
        </div>
    </div>
  );
};

export default Terminal;
