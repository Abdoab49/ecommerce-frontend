import React from "react";
import "./VektorLab.css";

const projects = [
  {
    number: "01",
    code: "GLT PRFL",
    title: "GLT PRFL",
    description: "A portrait torn apart by its own compression artifacts.",
    image: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261119_115951_dfbb63e2-69b4-466d-9ad7-f4f7de9cd24c.png&w=800&q=85",
  },
  {
    number: "02",
    code: "NBL BLB",
    title: "NBL BLB",
    description: "A liquid metaball that reshapes itself around a tiny nebula.",
    image: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261119_115952_fa09b8fe-2f53-4d81-9284-5d78071532bd.png&w=800&q=85",
  },
  {
    number: "03",
    code: "DTH FRM",
    title: "DTH FRM",
    description: "Portraits rebuilt from ordered dither blocks.",
    image: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261119_115951_23ecfa34-c7f3-4075-8dcb-d8e0e502fcba.png&w=800&q=85",
  },
  {
    number: "04",
    code: "PXL GLPH",
    title: "PXL GLPH",
    description: "An 8-bit glyph engine that turns sound into a pixel sigil.",
    image: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261119_115844_f4f7427a-8b16-4e63-aa5c-b27873498709.png&w=800&q=85",
  },
  {
    number: "05",
    code: "CHR KNOT",
    title: "CHR KNOT",
    description: "An endless chrome knot, tied and re-tied in real time.",
    image: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261119_115845_9e7421de-5902-47f8-81a3-d02392c56fb0.png&w=800&q=85",
  },
  {
    number: "06",
    code: "TYP ARC",
    title: "TYP ARC",
    description: "Condensed type reprinted through a virtual xerox loop.",
    image: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261119_115844_481db69e-e141-4bb7-869c-4d56cd1a609a.png&w=800&q=85",
  },
  {
    number: "07",
    code: "MSC CUBE",
    title: "MSC CUBE",
    description: "A low-res voxel cube glowing in a field of tiles.",
    image: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261119_115845_d2d9b7b9-4f9b-417d-92f4-3cac1fc68881.png&w=800&q=85",
  },
  {
    number: "08",
    code: "MLT SPHR",
    title: "MLT SPHR",
    description: "A wireframe planet melting into a neon puddle.",
    image: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261119_115844_68bb6bd9-4c0b-4fa9-b6ae-e521d48fabeb.png&w=800&q=85",
  },
  {
    number: "09",
    code: "HLO SILK",
    title: "HLO SILK",
    description: "Iridescent fabric folding under a wind you steer.",
    image: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261119_115844_e3917370-94ca-4fde-b231-938c6630c739.png&w=800&q=85",
  },
  {
    number: "10",
    code: "HEX 7F",
    title: "HEX 7F",
    description: "Hex numbers cut, glitched and halftoned.",
    image: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261119_115845_bc9dcc9e-09cd-4e45-9072-8d19420c45ac.png&w=800&q=85",
  },
];

function LabNavigation() {
  return (
    <header className="vl-nav">
      <a className="vl-brand" href="#top" aria-label="Vektor Lab home">
        <span className="vl-brand-mark">✳</span>
        <span>VEKTOR<span className="vl-brand-light">LAB</span></span>
      </a>
      <nav className="vl-nav-links" aria-label="Main navigation">
        <a href="#lab">LAB.EXP</a>
        <a href="#about">ABOUT</a>
        <a href="#contact">LET'S TALK</a>
      </nav>
      <div className="vl-nav-status"><span /> AVAILABLE FOR SELECT PROJECTS</div>
    </header>
  );
}

function LabIntro() {
  return (
    <section className="vl-intro" id="top">
      <div className="vl-kicker"><span>INDEPENDENT CREATIVE STUDIO</span><span>EST. MMXXIV</span></div>
      <h1>VEKTOR<span>LAB</span></h1>
      <div className="vl-intro-bottom">
        <p>Digital matter. Experimental form.<br />An ongoing study of things in motion.</p>
        <div className="vl-index">SELECTED WORKS <span>— 2026</span></div>
      </div>
      <div className="vl-rule" />
    </section>
  );
}

function ProjectCard({ project }) {
  return (
    <article className="vl-project-card">
      <div className="vl-project-image">
        <img src={project.image} alt={project.title} />
        <span className="vl-project-number">{project.number} / 10</span>
      </div>
      <div className="vl-project-meta">
        <h2>{project.code}</h2>
        <span>↗</span>
      </div>
      <p>{project.description}</p>
    </article>
  );
}

function ProjectGallery() {
  return (
    <section className="vl-gallery" id="lab" aria-label="Selected projects">
      <div className="vl-gallery-heading">
        <span>01 — SELECTED EXPERIMENTS</span>
        <div className="vl-view-label"><span>VIEW</span><span className="is-active">GRID</span></div>
      </div>
      <div className="vl-project-grid">
        {projects.map((project) => <ProjectCard key={project.number} project={project} />)}
      </div>
      <div className="vl-gallery-end"><span>END OF INDEX</span><span>10 OBJECTS / 01 COLLECTION</span></div>
    </section>
  );
}

function LabFooter() {
  return (
    <footer className="vl-footer" id="contact">
      <div className="vl-footer-top">
        <span>VEKTOR LAB — DIGITAL EXPERIMENTS</span>
        <a href="mailto:hello@vektorlab.studio">LET'S TALK ↗</a>
      </div>
      <div className="vl-footer-bottom" id="about">
        <span>© VEKTOR LAB 2026</span>
        <span>INDEPENDENT BY DESIGN.</span>
        <span>ALL SYSTEMS NOMINAL.</span>
      </div>
    </footer>
  );
}

export default function VektorLab() {
  return (
    <main className="vektor-lab" id="vektor-lab">
      <LabNavigation />
      <LabIntro />
      <ProjectGallery />
      <LabFooter />
    </main>
  );
}
