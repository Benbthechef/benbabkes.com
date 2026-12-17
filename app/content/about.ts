// The About page. Replace each [prompt] with your own words; the square brackets mark what is still to do.
// While any are left, About shows only in `npm run dev`. The built site leaves the page and its menu link out, and adds them once every bracket is gone.
export const headline = "[Headline: one short line only you would write]";
export const paragraphs = [
  "[Where you started. Two or three sentences on how you got into kitchens and what that has to do with buildings.]",
  "[Where you are now. Your year, your program, where you live, and what you are working on this term.]",
  "[What you care about in a building. Name two or three things that keep coming back in your projects, and point to the project that shows each one.]",
  "[What you want next. The kind of office, the kind of work, and when you are free to start.]",
];
export const contact = "Write to me at"; // the email follows
export const photo = { img: "prep-table", alt: "A prep table with metal pans of cucumbers, olives, artichokes, red onion, tomatoes and lemons", caption: "[Caption: where this was, and why it is here. Or swap in a photo of you.]" };
export const aboutReady = ![headline, ...paragraphs, photo.caption].some((t) => t.includes("["));
