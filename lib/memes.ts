// Friends' meme photos live in /public/memes. Captions are generic on purpose.
export type Meme = { src: string; alt: string; caption: string };

export const MEMES: Meme[] = [
  { src: "/memes/sus.jpg", alt: "A suspicious side-eye", caption: "SHHH. TELL NO ONE." },
  { src: "/memes/shock.jpg", alt: "A shocked face", caption: "YOU GOT WHO?!" },
  { src: "/memes/hype.jpg", alt: "An ecstatic selfie with a peace sign", caption: "LET'S GOOOO" },
  { src: "/memes/squad.jpg", alt: "A group selfie at night", caption: "THE SQUAD ASSEMBLES" },
  { src: "/memes/nap.jpg", alt: "Napping with earbuds in", caption: "ME WAITING FOR MY GIFT" },
  { src: "/memes/snooze.jpg", alt: "Dead asleep, mouth open", caption: "WHEN THE SECRET GETS SPOILED" },
  { src: "/memes/bag.jpg", alt: "Walking at night with a plastic bag", caption: "ME AT 11PM BUYING A GIFT" },
  { src: "/memes/kitchen.jpg", alt: "Two people in a kitchen", caption: "NOT ME, I WAS COOKING" },
];

export const NAME_POOL = [
  "Rudolph", "Frosty", "Grinch", "Buddy", "Cindy Lou", "Jack Frost",
  "Krampus", "Tiny Tim", "Mrs. Claus", "Kevin", "Scrooge", "Hermey",
];
