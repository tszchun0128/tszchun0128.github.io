/* ─────────────────────────────────────────────────────────────
   EDIT EVERYTHING HERE.
   Your name, your biography and every project live in this file.
   Anything wrapped in [square brackets] is a placeholder to swap.
   ───────────────────────────────────────────────────────────── */
window.PORTFOLIO = {
  name: "Tori Chow",
  // Set this to a track path (e.g. "assets/music.mp3") to show the music button.
  music: "",
  bio: "I’m Tori Chow, a Hong Kong–based creative working across visual design and brand communications, with experience at Hermès and Maison Francis Kurkdjian. I’m drawn to the details that give a brand its character, from the type on a poster to the way an object is presented in a room.",
  // Long letter on Floor 04. The lobby postmark opens the short bio above.
  profileBio: [
    "I’m Tori, a recent University of Sydney graduate in Marketing and Business Law. I like making pretty things, and uni gave me plenty of excuses to do it. I started out designing posters for student events and loved seeing how a few choices about colour, type and layout could give people a feel for a night before it had even happened.",
    "At Maison Francis Kurkdjian, I got to write about fragrances people would first encounter on a screen. At Hermès, I saw how much the way an object was presented could change how you looked at it. Both made me pay more attention to the details I used to take for granted, whether I’m putting together a design or just taking a photo of something I like.",
    "I like taking a feeling I can’t quite put into words and giving it a shape someone else can recognise. Come along as I keep making things and share a little of what I find beautiful along the way."
  ],
  enterLabel: "Enter",
  cookieHint: "Please have a cookie!",
  cookieSignoff: "-t",
  nightNote: "The night clerk keeps a room\nno guest can book by name.\nFive keys lie tucked about the house.\nFind them all, then ring the bell.",
  nightSignoff: "- t",

  // Supper positions and widths are percentages of the silver tray.
  // The optional clip matches the outline of the original photo in index.html.
  supper: [
    { title: "Belgian waffle", src: "assets/processed/supper-waffle.jpg", clip: "waffle-cut", x: 29, y: 39, width: 33, tilt: -12 },
    { title: "Iced cinnamon roll", src: "assets/processed/supper-roll.jpg", clip: "roll-cut", x: 52, y: 32, width: 29, tilt: 16 },
    { title: "Lattice apple pie", src: "assets/processed/supper-pie.webp", x: 72, y: 43, width: 29, tilt: 3 },
    { title: "Salted soft pretzel", src: "assets/processed/supper-pretzel.jpg", clip: "pretzel-cut", x: 34, y: 65, width: 23, tilt: 26 },
    { title: "Jam heart biscuit", src: "assets/The princess and the goblin.jpeg", clip: "jam-cut", x: 54, y: 64, width: 25, tilt: -12 },
    { title: "Star chocolate truffle", src: "assets/processed/supper-truffle.jpg", clip: "truffle-cut", x: 71, y: 69, width: 21, tilt: 8 }
  ],

  /* The gallery numbers the frames in this order.
     A title in square brackets keeps the frame marked “Coming soon” until the work is ready.
     Each one opens at project.html?p=<slug>.
     - images: put files in assets/projects/ and give the path.
       The decorative print is replaced when the title and cover are ready.
     - frame: scroll, portrait or landscape.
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
      cover: { src: "assets/The princess and the goblin.jpeg", alt: "A heart-shaped jam biscuit dusted with sugar" },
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
    },
    { slug: "project-three", title: "[Project three title]", frame: "landscape", print: "bridge", cover: { src: "", alt: "" } },
    { slug: "project-four", title: "[Project four title]", frame: "scroll", print: "butterfly", cover: { src: "", alt: "" } },
    { slug: "project-five", title: "[Project five title]", frame: "portrait", print: "perfume", cover: { src: "", alt: "" } },
    { slug: "project-six", title: "[Project six title]", frame: "landscape", print: "horse", cover: { src: "", alt: "" } },
    { slug: "project-seven", title: "[Project seven title]", frame: "landscape", print: "hotel-print", cover: { src: "", alt: "" } }
  ]
};
