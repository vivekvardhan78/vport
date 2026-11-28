import type { TailoredResumePayload } from "@/app/api/generate-resume/route";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildTailoredResumeHtml(resume: TailoredResumePayload): string {
  const contactParts = [
    resume.email,
    resume.phone,
    resume.location,
    ...resume.links.map((l) => l.label),
  ].filter(Boolean);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(resume.fullName)} - Tailored Resume</title>
  <style>
    @page { margin: 0.55in; size: letter; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Inter, Arial, sans-serif;
      color: #111827;
      line-height: 1.42;
      margin: 0 auto;
      max-width: 820px;
      padding: 28px;
      font-size: 11pt;
    }
    header { text-align: center; border-bottom: 1.5px solid #1f2937; padding-bottom: 10px; margin-bottom: 14px; }
    h1 { margin: 0; font-size: 20pt; letter-spacing: 0.02em; text-transform: uppercase; }
    .headline { margin: 4px 0; font-size: 11pt; font-weight: 600; color: #374151; }
    .contact { font-size: 9.5pt; color: #4b5563; }
    section { margin-bottom: 13px; }
    h2 {
      font-size: 11pt;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      border-bottom: 1px solid #d1d5db;
      padding-bottom: 3px;
      margin: 0 0 7px 0;
      color: #111827;
    }
    .item { margin-bottom: 9px; }
    .item-header { display: flex; justify-content: space-between; font-weight: 600; font-size: 10.5pt; }
    .item-sub { font-size: 9.5pt; color: #4b5563; margin-bottom: 3px; }
    ul { margin: 3px 0 0 18px; padding: 0; }
    li { margin-bottom: 2.5px; font-size: 10pt; }
    p { margin: 0; font-size: 10pt; }
    .skills-line { font-size: 10pt; }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(resume.fullName)}</h1>
    <div class="headline">${escapeHtml(resume.headline)}</div>
    <div class="contact">${escapeHtml(contactParts.join(" | "))}</div>
  </header>

  <section>
    <h2>Professional Summary</h2>
    <p>${escapeHtml(resume.tailoredSummary)}</p>
  </section>

  ${
    resume.relevantSkills.length > 0
      ? `<section>
    <h2>Technical Skills</h2>
    <p class="skills-line">${escapeHtml(resume.relevantSkills.join(" • "))}</p>
  </section>`
      : ""
  }

  ${
    resume.experiences.length > 0
      ? `<section>
    <h2>Experience</h2>
    ${resume.experiences
      .map(
        (exp) => `<div class="item">
      <div class="item-header">
        <span>${escapeHtml(exp.jobTitle)} — ${escapeHtml(exp.company)}</span>
        <span>${escapeHtml(exp.duration)}</span>
      </div>
      ${
        exp.bullets.length > 0
          ? `<ul>${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
          : ""
      }
    </div>`
      )
      .join("")}
  </section>`
      : ""
  }

  ${
    resume.projects.length > 0
      ? `<section>
    <h2>Relevant Projects</h2>
    ${resume.projects
      .map(
        (proj) => `<div class="item">
      <div class="item-header">
        <span>${escapeHtml(proj.title)}</span>
        <span>${escapeHtml(proj.category)}</span>
      </div>
      ${
        proj.technologies.length > 0
          ? `<div class="item-sub">Tech: ${escapeHtml(proj.technologies.join(", "))}</div>`
          : ""
      }
      ${
        proj.bullets.length > 0
          ? `<ul>${proj.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
          : ""
      }
    </div>`
      )
      .join("")}
  </section>`
      : ""
  }

  ${
    resume.education.length > 0
      ? `<section>
    <h2>Education</h2>
    ${resume.education
      .map(
        (ed) => `<div class="item">
      <div class="item-header">
        <span>${escapeHtml(ed.degree)} — ${escapeHtml(ed.institution)}</span>
        <span>${escapeHtml(ed.duration)}</span>
      </div>
      ${ed.grade ? `<div class="item-sub">Grade: ${escapeHtml(ed.grade)}</div>` : ""}
    </div>`
      )
      .join("")}
  </section>`
      : ""
  }

  ${
    resume.certifications.length > 0
      ? `<section>
    <h2>Certifications</h2>
    <p>${escapeHtml(resume.certifications.join(" | "))}</p>
  </section>`
      : ""
  }

  ${
    resume.achievements.length > 0
      ? `<section>
    <h2>Achievements</h2>
    <ul>${resume.achievements.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ul>
  </section>`
      : ""
  }
</body>
</html>`;
}
