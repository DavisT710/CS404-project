// Everything the portfolio says lives in this file. Edit it, save, and reload the page.
//
// Anything marked `sample: true` is placeholder text and shows a small SAMPLE tag
// on the page. Replace the text with your real details, then delete the
// `sample: true` line so the tag goes away.
//
// Links with an empty href ("") are hidden, so nothing on the page points nowhere.

window.PORTFOLIO = {
  name: "Tanner Davis",
  tagline: "Computer science student, seeking a software engineering internship.",

  contact: {
    email: { text: "tanner@example.com", sample: true },
    location: { text: "City, State", sample: true },
    links: [
      { label: "GitHub", text: "github.com/your-handle", href: "https://github.com/your-handle", sample: true },
      { label: "LinkedIn", text: "linkedin.com/in/your-handle", href: "https://www.linkedin.com/in/your-handle", sample: true },
    ],
  },

  education: [
    {
      school: "University name",
      degree: "B.S. in Computer Science",
      dates: "Expected May 2028",
      place: "City, State",
      gpa: "GPA 3.X / 4.0",
      summary: "One sentence on a focus, minor, honors program, or scholarship, if you have one.",
      sample: true,
    },
  ],

  coursework: {
    items: ["CS 404", "Data Structures", "Algorithms", "Computer Architecture", "Operating Systems", "Databases"],
    sample: true,
  },

  // Newest first. The page draws these as a linked list.
  experience: [
    {
      role: "Role title",
      org: "Company or lab name",
      place: "City, State",
      start: "May 2026",
      end: "Aug 2026",
      bullets: [
        "What you built or improved, and the tools you used to do it.",
        "A result you can point to: a number, a shipped feature, a team that used it.",
      ],
      sample: true,
    },
    {
      role: "Role title",
      org: "Campus job, club, or volunteer team",
      place: "City, State",
      start: "Aug 2025",
      end: "Present",
      bullets: [
        "A responsibility that shows you can be trusted with real work.",
        "Something you started, fixed, or taught.",
      ],
      sample: true,
    },
  ],

  // The first project gets the large figure. `proc` is written like a procedure
  // name in a textbook: words joined by hyphens.
  projects: [
    {
      proc: "Sorting-Visualizer",
      arg: "A",
      meta: "CS 404 · 2026",
      description:
        "Bubble sort, quick sort, and merge sort run on the same numbers at the same time. " +
        "A Python back end does the sorting and records every comparison, swap, and write; " +
        "the browser replays those steps for all three algorithms in lockstep, one operation per tick each, " +
        "so whichever finishes first did the least work. Play, pause, step, and scrub through any run.",
      detail: "Runs with nothing but python3: the server uses only the standard library.",
      tech: ["Python", "JavaScript", "HTML", "CSS", "Canvas"],
      links: [
        { label: "Source code", href: "" },
      ],
      image: {
        src: "img/sorting-visualizer.jpg",
        alt: "The sorting visualizer partway through a run: three rows of bars for bubble, quick, and merge sort, with compared, swapped, and finished bars highlighted.",
        caption:
          "The visualizer 54 operations into a 16-number run. Quick sort needs 64 operations in all, " +
          "merge sort 111, and bubble sort 170, so the bars show the cost difference as it happens.",
      },
    },
    {
      proc: "Your-Project",
      arg: "input",
      meta: "Course or personal · 2025",
      description:
        "Two sentences: what it does and who it is for, then the hardest problem you solved while building it.",
      tech: ["Language", "Framework", "Tool"],
      links: [{ label: "Source code", href: "" }],
      sample: true,
    },
    {
      proc: "Another-Project",
      arg: "data",
      meta: "Hackathon · 2025",
      description:
        "What you built, how long it took, and what you would change if you built it again.",
      tech: ["Language", "Library"],
      links: [{ label: "Demo", href: "" }],
      sample: true,
    },
  ],

  resume: {
    // Put your resume PDF in the portfolio folder with this file name.
    file: "resume.pdf",
    updated: "November 2026",
    sample: true,
  },

  skills: {
    rows: [
      { area: "Languages", items: ["Python", "JavaScript", "HTML", "CSS"] },
      { area: "Tools", items: ["Git", "VS Code", "Linux command line"] },
      { area: "Concepts", items: ["Data structures", "Sorting algorithms", "Client–server web apps"] },
    ],
    sample: true,
  },
};
