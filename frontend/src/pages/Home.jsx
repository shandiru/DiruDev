import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  siLaravel, siReact, siTailwindcss, siWordpress, siExpress, siMongodb, siMysql,
  siGooglesearchconsole, siGoogleanalytics,
} from "simple-icons/icons";
import { profile, projects as featuredProjects, experience, skills } from "../data.js";
import { wrap, btnPrimary, btnQuiet, Reveal, Section, fmtDate } from "../ui.jsx";
import { api } from "../lib/api.js";
import ContactForm from "../components/ContactForm.jsx";

const tools = [
  ["Laravel", siLaravel], ["React", siReact], ["Tailwind CSS", siTailwindcss],
  ["WordPress", siWordpress], ["Express.js", siExpress], ["MongoDB", siMongodb],
  ["MySQL", siMysql], ["Google Search Console", siGooglesearchconsole],
  ["Google Analytics", siGoogleanalytics],
];

function Arrow({ diagonal = false }) {
  return <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none"><path d={diagonal ? "M5 15 15 5M6 5h9v9" : "M3.5 10h12m-5-5 5 5-5 5"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function useMagneticButtons() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return undefined;
    const nodes = [...document.querySelectorAll(".magnetic")];
    const cleanups = nodes.map((node) => {
      const move = (event) => {
        const rect = node.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - .5) * 9;
        const y = ((event.clientY - rect.top) / rect.height - .5) * 7;
        node.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      };
      const reset = () => { node.style.translate = "0 0"; };
      node.addEventListener("pointermove", move, { passive: true });
      node.addEventListener("pointerleave", reset);
      return () => { node.removeEventListener("pointermove", move); node.removeEventListener("pointerleave", reset); };
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);
}

function useCountUp(target) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);
  useEffect(() => {
    const node = ref.current;
    if (!node || !("IntersectionObserver" in window)) { setValue(target); return; }
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setValue(target); return; }
      const start = performance.now();
      const duration = 1100;
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 4);
        setValue(Math.round(target * eased));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [target]);
  return [ref, value];
}

function Hero() {
  const [countRef, count] = useCountUp(70);
  return (
    <section id="top" className="hero-section">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
      <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
      <div className={`${wrap} hero-layout`}>
        <div className="hero-main">
          <p className="eyebrow hero-kicker"><span className="eyebrow-line" />Independent engineer <span className="eyebrow-divider">/</span> Sri Lanka</p>
          <h1 className="hero-title"><span className="hero-line"><span>Web products</span></span><span className="hero-line"><span>built to <em>move</em></span></span><span className="hero-line"><span>business forward.</span></span></h1>
          <p className="hero-intro">I'm Dirushan, a software engineer in Sri Lanka. I build full-stack applications and business websites for growing teams in the UK and Australia.</p>
          <div className="hero-actions">
            <a href="#contact" data-track="Hero: Discuss a project" className="button button-primary magnetic">Discuss a project <Arrow diagonal /></a>
            <a href="#projects" className="button button-text">Explore selected work <Arrow /></a>
          </div>
        </div>
        <aside className="hero-aside" aria-label="At a glance">
          <div className="hero-aside-top"><span className="eyebrow">Remote collaboration</span><span className="eyebrow">GMT+5:30</span></div>
          <p className="hero-aside-copy">From first brief to launch, with clear communication at every step.</p>
          <div className="hero-stat" ref={countRef}>
            <span className="hero-stat-number" aria-hidden="true">{count}<i>+</i></span>
            <span className="hero-stat-label">projects delivered</span>
            <span className="sr-only">More than 70 projects delivered</span>
          </div>
          <div className="hero-mark" aria-hidden="true"><span>D</span><i /></div>
        </aside>
      </div>
      <div className="hero-bottomline"><span>Digital products / Web platforms / Business sites</span><a href="#services">Scroll to explore <span aria-hidden="true">↓</span></a></div>
    </section>
  );
}

function TechStack() {
  return (
    <section className="tech-band" aria-label="Technologies and services">
      <div className={`${wrap} tech-heading`}><span className="eyebrow">Tools I work with</span><span className="tech-caption">A practical stack, picked for the problem</span></div>
      <div className="tech-viewport">
        <div className="tech-track">
          {[false, true].map((duplicate) => <div key={String(duplicate)} aria-hidden={duplicate || undefined} className="tech-group">
            {tools.map(([name, icon]) => <div className="tech-item" key={`${duplicate}-${name}`}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="tech-icon" style={{ "--tool-color": `#${icon.hex}` }}><path fill="currentColor" d={icon.path} /></svg><span>{name}</span>
            </div>)}
          </div>)}
        </div>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className={`${wrap} services-section`}>
      <div className="section-intro"><div><p className="eyebrow">01 / What I do</p><h2>Thoughtful builds.<br /><span>Measurable impact.</span></h2></div><p className="section-intro-copy">From a sharp first release to a mature product that needs care, I make web technology useful to the people running your business.</p></div>
      <div className="services-grid">
        <Reveal className="service-card service-card-featured"><div className="service-card-top"><span className="service-number">01</span><span className="service-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M5 7h22v18H5zM5 12h22M11 7v5m10 0v13" stroke="currentColor" strokeWidth="1.4"/><path d="M10 18h6m-6 3h6" stroke="currentColor" strokeWidth="1.4"/></svg></span></div><h3>Full-stack applications</h3><p>Fast, reliable web products shaped around your users, workflows, and next stage of growth.</p><span className="service-foot">React / Node / Laravel</span></Reveal>
        <Reveal className="service-card service-card-small"><div className="service-card-top"><span className="service-number">02</span><span className="service-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M6 8h20v16H6zM10 12h12M10 16h8M10 20h11" stroke="currentColor" strokeWidth="1.4"/><path d="M23 5v6m-3-3h6" stroke="currentColor" strokeWidth="1.4"/></svg></span></div><h3>Business websites</h3><p>Clear, responsive websites that make it easier for the right customers to take action.</p><span className="service-foot">Design / Build / SEO</span></Reveal>
        <Reveal className="service-card service-card-small"><div className="service-card-top"><span className="service-number">03</span><span className="service-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M7 24V8m0 16h18M11 20l4-5 4 2 6-8" stroke="currentColor" strokeWidth="1.5"/><circle cx="25" cy="9" r="2" fill="currentColor"/></svg></span></div><h3>Improve what exists</h3><p>Untangle bugs, improve performance, connect services, and make the next change easier.</p><span className="service-foot">Stability / Speed / Support</span></Reveal>
      </div>
    </section>
  );
}

function Projects({ projects }) {
  return (
    <section id="projects" className="work-section">
      <div className={`${wrap} work-inner`}>
        <div className="section-intro work-intro"><div><p className="eyebrow">02 / Selected work</p><h2>Built for the<br /><span>real world.</span></h2></div><p className="section-intro-copy">A selection of independent products and client work. Each project starts with a real need and ends with something people can use.</p></div>
        <div className="case-list">{projects.map((project, index) => <Reveal key={project.name} className={`case-row case-row-${index % 2 ? "reverse" : "forward"}`}>
          <a href={project.url} target="_blank" rel="noreferrer" aria-label={`Open ${project.name}, opens in a new tab`} className={`case-visual case-visual-${(index % 4) + 1}`}>
            <div className="case-visual-top"><span>{String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span><span>LIVE PROJECT <Arrow diagonal /></span></div>
            <div className="case-art" aria-hidden="true"><span className="case-art-index">{String(index + 1).padStart(2, "0")}</span><span className="case-art-name">{project.name}</span><i /></div>
            <div className="case-visual-bottom"><span>{new URL(project.url).hostname.replace(/^www\./, "")}</span><span className="case-open">Open site <Arrow diagonal /></span></div>
          </a>
          <div className="case-copy"><p className="eyebrow">{project.own ? "Independent product" : `Selected project / ${String(index + 1).padStart(2, "0")}`}</p><h3>{project.name}</h3><p>{project.text}</p><a href={project.url} target="_blank" rel="noreferrer" className="case-link">View project <Arrow diagonal /></a></div>
        </Reveal>)}</div>
      </div>
    </section>
  );
}

function ProofStrip() {
  return <section className="proof-strip" aria-label="Experience highlights"><div className={wrap}><p className="eyebrow">Built across borders</p><div className="proof-items"><p><strong>70+</strong><span>projects delivered</span></p><p><strong>UK</strong><span>direct client work</span></p><p><strong>AU</strong><span>product teams</span></p><p><strong>End-to-end</strong><span>from brief to launch</span></p></div></div></section>;
}

function Process() {
  const steps = [
    ["01", "Get clear on the goal", "We define what needs to change, who it serves, and what a useful first release looks like."],
    ["02", "Build in the open", "You see steady progress, get clear answers, and have room to shape the work as it takes form."],
    ["03", "Launch, learn, improve", "I handle deployment and can stay on to resolve issues and make the next improvements."],
  ];
  return <section id="process" className="process-section"><div className={`${wrap} process-layout`}><div className="process-sticky"><p className="eyebrow">03 / How I work</p><h2>Clear steps.<br /><span>No surprises.</span></h2><p>Good work comes from a clear brief, useful feedback, and a reliable path to launch.</p></div><div className="process-steps">{steps.map(([number, title, copy]) => <Reveal key={number} className="process-step"><span className="process-number">{number}</span><div><h3>{title}</h3><p>{copy}</p></div><span className="process-arrow" aria-hidden="true"><Arrow diagonal /></span></Reveal>)}</div></div></section>;
}

function About() {
  return <section id="about" className="about-section"><div className={`${wrap} about-layout`}><div className="about-image-wrap"><span className="eyebrow">Based in Sri Lanka / Working worldwide</span><img src="/profile-dirushan.webp" alt="Portrait of Dirushan" width="520" height="630" loading="lazy" decoding="async" /><span className="image-caption">Dirushan / Software engineer</span></div><div className="about-copy"><p className="eyebrow">04 / A little about me</p><h2>Part engineer.<br /><span>Part problem-solver.</span></h2><div className="about-prose">{profile.about.map((text) => <p key={text}>{text}</p>)}</div><dl className="skills-grid">{skills.map((skill) => <div key={skill.group}><dt>{skill.group}</dt><dd>{skill.items}</dd></div>)}</dl></div></div></section>;
}

function Experience() {
  return <Section id="experience" title="Experience that compounds"><div className="experience-list">{experience.map((item, index) => <Reveal key={item.role + item.period} className="experience-row"><span className="experience-index">{String(index + 1).padStart(2, "0")}</span><span className="experience-period">{item.period}</span><div className="experience-main"><h3>{item.role}</h3><p className="experience-company">{item.company}</p><ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul></div></Reveal>)}</div></Section>;
}

function LatestPosts() {
  const [posts, setPosts] = useState([]);
  useEffect(() => { api.get("/api/posts").then((items) => setPosts(items.slice(0, 3))).catch(() => {}); }, []);
  if (!posts.length) return null;
  return <Section id="blog" title="Notes from the work"><div className="post-grid">{posts.map((post, index) => <Reveal key={post.slug} className="post-card"><Link to={`/blog/${post.slug}`}><span className="eyebrow">{fmtDate(post.publishedAt)} <i>/</i> 0{index + 1}</span><h3>{post.title}</h3>{post.excerpt && <p>{post.excerpt}</p>}<span className="post-arrow"><Arrow diagonal /></span></Link></Reveal>)}</div><Link to="/blog" className={`${btnQuiet} posts-more`}>All writing <Arrow /></Link></Section>;
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); window.setTimeout(() => setCopied(false), 2000); }
    catch { window.location.href = `mailto:${profile.email}`; }
  };
  return <section id="contact" className="contact-section"><div className={wrap}><div className="contact-top"><p className="eyebrow">05 / Start a conversation</p><h2>Have a good<br /><span>problem to solve?</span></h2><p>Tell me where you want to get to. I’ll help you work out the best next step.</p><a className="contact-email magnetic" href={`mailto:${profile.email}`}>{profile.email}<Arrow diagonal /></a><div className="contact-links"><button type="button" onClick={copyEmail}>{copied ? "Email copied" : "Copy email"}</button><a href={profile.github} target="_blank" rel="noreferrer">GitHub <Arrow diagonal /></a></div></div><div className="contact-form-panel"><span className="eyebrow">Project enquiry</span><ContactForm /></div></div></section>;
}

export default function Home() {
  const [projects, setProjects] = useState(featuredProjects);
  useMagneticButtons();
  useEffect(() => {
    api.get("/api/projects").then((managed) => {
      if (!Array.isArray(managed) || managed.length === 0) return;
      const byName = new Map(managed.map((project) => [project.name.trim().toLowerCase(), project]));
      const featured = featuredProjects.map((project) => byName.get(project.name.trim().toLowerCase()) || project);
      const featuredNames = new Set(featuredProjects.map((project) => project.name.trim().toLowerCase()));
      const additions = managed.filter((project) => !featuredNames.has(project.name.trim().toLowerCase()));
      setProjects([...featured, ...additions]);
    }).catch(() => {});
  }, []);
  return <>
    <Hero />
    <TechStack />
    <Services />
    <Projects projects={projects} />
    <ProofStrip />
    <Process />
    <About />
    <Experience />
    <LatestPosts />
    <Contact />
  </>;
}
