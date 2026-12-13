/* ─────────────────────────────────────────────────────────────
   EDIT EVERYTHING HERE.
   Your name, your one-liner and every project live in this file.
   Anything wrapped in [square brackets] is a placeholder to swap.
   ───────────────────────────────────────────────────────────── */
window.PORTFOLIO = {
  name: "Tori Chow",
  bio: "I’m Tori Chow, a Hong Kong–based creative working across visual design and brand communications, with experience at Hermès and Maison Francis Kurkdjian. I’m drawn to the details that give a brand its character, from the type on a poster to the way an object is presented in a room.",
  enterLabel: "Enter",

  /* Projects appear on Selected Work in this order.
     Each one opens at project.html?p=<slug>.
     - images: put files in assets/projects/ and give the path.
       Leave src empty ("") to show a labelled placeholder.
     - links: optional; delete the list or leave it [] for none. */
  projects: [
    {
      slug: "the-princess-and-the-goblin",
      title: "The Princess & the Goblin",
      year: "[Year]",
      role: "[Your role]",
      discipline: "[Discipline — e.g. Book cover, Photography]",
      summary: "[A one- or two-sentence description of the project.]",
      story: [
        "[The brief: what you were asked to make, and for whom.]",
        "[Your approach: the decisions, the materials, the process.]",
        "[The outcome: what the finished work does, and what you learned.]"
      ],
      cover: { src: "assets/The princess and the goblin.jpeg", alt: "[Describe the cover image]" },
      gallery: [
        { src: "", alt: "", caption: "[Process image or detail shot]" },
        { src: "", alt: "", caption: "[Second detail shot]" }
      ],
      credits: "[Collaborators, client, or remove]",
      links: [
        { label: "[Link label — e.g. View the book]", href: "#" }
      ]
    },
    {
      slug: "project-two",
      title: "[Project two title]",
      year: "[Year]",
      role: "[Your role]",
      discipline: "[Discipline]",
      summary: "[Short description.]",
      story: ["[Project story.]"],
      cover: { src: "", alt: "" },
      gallery: [],
      credits: "",
      links: []
    }
  ]
};
