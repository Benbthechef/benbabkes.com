// The words and pictures for each project. Change text here; the design follows.
export type Shot = { img: string; caption: string; alt: string };
export type Row = Shot[];
export type Project = {
  slug: string; title: string; place: string; course: string; term: string; instructor?: string;
  order: [string, string][];      // the lines on the ticket
  kind: string; idea: string; text: string[]; materials?: string;
  hero: Shot; sections: { title: string; rows: Row[] }[];
};

export const projects: Project[] = [
  {
    slug: "the-table", title: "The Table", place: "Portland, Oregon", course: "ARCH 484", term: "Fall 2026", instructor: "Sebastian Guivernau",
    order: [["29", "homes"], ["1", "food hall"], ["1", "raised deck"]],
    kind: "Prefab housing and a food hall",
    idea: "Mise en place: the prep isn’t the point, it’s what the prep frees people to do.",
    text: [
      "The studio asked what Portland can start now on the former USPS site, when no one can see demand past 2030. Housing is the known need, so each of us designed a prefab system.",
      "The Table is a raised deck built first, so the homes and the food can drop in. Every home has a glass kitchen box on the facade, so cooking is on display to the street. At grade, a food hall and a shared commissary open pass windows onto the passage, and food carts park on the deck and restock from the commissary.",
    ],
    materials: "Bolted steel kit on a 10 ft frame",
    hero: { img: "table-park", caption: "From the park", alt: "Render of The Table from the park: stacked steel and glass homes, with the Union Station clock tower behind" },
    sections: [
      { title: "Concept", rows: [[
        { img: "table-fridge", caption: "Concept model: the prep fridge. A frame holds the pans, and the pans swap out.", alt: "Model of a restaurant prep fridge with its lid open and colored pans set into the top" },
        { img: "table-parti", caption: "Parti: eight buildings set on one raised table", alt: "Axonometric of eight colored building blocks above a raised base with matching openings" },
      ]] },
      { title: "The kit", rows: [
        [{ img: "table-kit", caption: "Assembly on the 10 ft frame: base, frame, floors, skin, interior", alt: "Five small axonometric drawings showing one module being assembled" }],
        [{ img: "table-struct", caption: "Structure of the whole block", alt: "Line axonometric of the steel frame across the whole block" },
         { img: "table-cluster", caption: "One townhouse cluster, down to its foundations", alt: "Line axonometric of a single townhouse cluster frame with its foundations" }],
      ] },
      { title: "Plan and section", rows: [
        [{ img: "table-ground", caption: "Ground floor plan. Homes and food share the passages between buildings.", alt: "Ground floor plan of the block beside the Broadway Bridge ramp" }],
        [{ img: "table-section-a", caption: "Section A, north to south, looking west", alt: "Long black and white section through homes, stairs and the passage" }],
        [{ img: "table-section-d", caption: "Section D, east to west, looking north. The bridge ramp is at right.", alt: "Section through two townhouse clusters with the Broadway Bridge ramp at right" }],
        [{ img: "table-south", caption: "South elevation, with the food signs in color", alt: "South elevation with colored kitchen boxes and signs against black linework" }],
      ] },
      { title: "How it goes together", rows: [[{ img: "table-wall", caption: "Section perspective through a townhouse cluster: roof, kitchen box, floor and the base of the table", alt: "Wall section with numbered assembly notes beside a perspective of the facade" }]] },
      { title: "Inside", rows: [
        [{ img: "table-passage", caption: "The passage, with pass windows on both sides", alt: "Render of people walking a narrow passage lined with food windows and signs" },
         { img: "table-home", caption: "Home 310: the kitchen box, looking south", alt: "Render of a home kitchen with a range against tall windows and a family table" }],
        [{ img: "table-hall", caption: "The food hall", alt: "Render of the food hall with shared wood tables and a stall counter" },
         { img: "table-terrace", caption: "The roof terrace, looking to the park and city", alt: "Render of people around a table on a roof terrace under string lights" }],
      ] },
      { title: "Model", rows: [[
        { img: "table-model", caption: "Final site model. The Table sits on its brick base.", alt: "Photo of a black block model among white neighboring buildings" },
        { img: "table-model-eye", caption: "Eye level: black frame, translucent panels", alt: "Photo of the black model at eye level in window light" },
      ]] },
    ],
  },
  {
    slug: "portland-resonance", title: "Portland Resonance", place: "Portland, Oregon", course: "ARCH 384", term: "Spring 2026", instructor: "Gwynne Mhuireach",
    order: [["1", "black box"], ["1", "flex room"], ["1", "bar"]],
    kind: "Performing arts center",
    idea: "Spaces are instruments. Circulation is the conductor.",
    text: [
      "A performing arts center on NE Alberta Street. Program is stacked by how loud it is and who uses it: the lobby, scene shop and flex room at the street, the black box held in the middle, practice rooms and classrooms above, and the bar below.",
      "One circulation route ties every floor back to the lobby. A cedar and ash slat rainscreen over a wood-framed wall carries the rhythm of the plan out to the street.",
    ],
    materials: "Red cedar, thermally modified ash, Corten, Douglas fir, blackened steel",
    hero: { img: "res-elevation", caption: "South elevation", alt: "South elevation: waves of vertical wood slats run across three floors" },
    sections: [
      { title: "Section", rows: [
        [{ img: "res-section-c", caption: "Section perspective C: scene shop, flex room and lobby at the street, bar and tech lab below", alt: "Section perspective with people in each room, floors and walls cut in black" }],
        [{ img: "res-section-a", caption: "Section A, with the black box at right", alt: "Black and white section showing the black box theater beside practice rooms" }],
      ] },
      { title: "Plans", rows: [[
        { img: "res-ground", caption: "Ground floor. Public space in green.", alt: "Ground floor plan with lobby, flex room, scene shop and black box" },
        { img: "res-third", caption: "Third floor: classrooms open to the terrace", alt: "Third floor plan with two classrooms and a long terrace" },
      ]] },
      { title: "Program and structure", rows: [[
        { img: "res-program", caption: "Program by floor", alt: "Stacked color blocks showing the program on four levels" },
        { img: "res-cores", caption: "Circulation cores", alt: "Stacked floor outlines joined by pink vertical cores" },
        { img: "res-structure", caption: "Structural system", alt: "Exploded axonometric of facade, walls, timber frame and floors" },
      ]] },
      { title: "Facade", rows: [
        [{ img: "res-facade", caption: "Exploded facade bay: slat rainscreen and wall assembly", alt: "Exploded axonometric of one facade bay and its wall layers" }],
        [{ img: "res-corner", caption: "South-west corner", alt: "Dusk render of the building at a street corner, with wave-shaped wood slats" },
         { img: "res-lobby", caption: "Lobby", alt: "Render of the lobby with long shadows across the floor" }],
      ] },
      { title: "Inside", rows: [[
        { img: "res-bar", caption: "Bar", alt: "Render of the basement bar with a slatted wood ceiling" },
        { img: "res-flex", caption: "Flex room", alt: "Render of the flex room set with chairs and a piano" },
      ]] },
    ],
  },
  {
    slug: "eugene-market-hall", title: "Eugene Market Hall", place: "Eugene, Oregon", course: "ARCH 383", term: "Fall 2025",
    order: [["2", "volumes"], ["1", "fir frame"], ["1", "river terrace"]],
    kind: "Food market hall",
    idea: "A timber market that walks you from the street to the river.",
    text: [
      "A food market hall on the downtown Eugene riverfront. Two volumes sit on a brick base and connect through an upper dining terrace that faces the Willamette.",
      "A Douglas fir frame sets the grid for the vendor stalls and stays exposed inside. The route runs street, market floor, stair, terrace, river view.",
    ],
    materials: "Douglas fir frame, brick base, wood-clad upper volumes",
    hero: { img: "market-aerial", caption: "Aerial from downtown. AI-assisted image, made from my model.", alt: "Aerial view of two timber and brick volumes joined by a terrace, with the river behind" },
    sections: [
      { title: "Site", rows: [[{ img: "market-site-section", caption: "Site section, street at left, river at right", alt: "Very wide section showing the ground falling from the street to the river" }]] },
      { title: "Section", rows: [[
        { img: "market-section-b", caption: "Section B, under the butterfly roof", alt: "Section through a two-story hall with a butterfly roof" },
        { img: "market-section-c", caption: "Section C, through the stair", alt: "Section through the stair that joins the market floor and the terrace" },
      ]] },
      { title: "Plans", rows: [[
        { img: "market-ground", caption: "Ground floor plan", alt: "Ground floor plan of two volumes with a column grid" },
        { img: "market-second", caption: "Second floor plan, with the terrace between the volumes", alt: "Second floor plan showing two volumes either side of a terrace" },
      ]] },
      { title: "Structure", rows: [[{ img: "market-structure", caption: "Exploded structure: roofs, frames and base", alt: "Exploded axonometric of the roof framing, timber frames and base" }]] },
    ],
  },
  {
    slug: "olive-st-commons", title: "Olive St Commons", place: "Eugene, Oregon", course: "ARCH 284", term: "Spring 2025",
    order: [["1", "bathhouse"], ["2", "stories"], ["1", "courtyard"]],
    kind: "Public bathhouse",
    idea: "A bathhouse that moves from public to private as you go in and up.",
    text: [
      "A public bathhouse on a narrow lot in downtown Eugene. A curved two-story bar runs the length of the site against the straight walls of its neighbors, leaving a linear courtyard for a path and seating.",
      "Social spaces sit at the ground along the courtyard. Private rooms stack above, off a single corridor. It was my first full building.",
    ],
    hero: { img: "olive-street", caption: "From the street", alt: "Render of a curved wood-clad upper floor over an open ground floor and planted courtyard" },
    sections: [
      { title: "Section", rows: [
        [{ img: "olive-long", caption: "Long section", alt: "Long section, two stories of rooms cut in solid black" }],
        [{ img: "olive-section-a", caption: "Section A, with the courtyard at right", alt: "Short section through the building and courtyard between black neighbors" },
         { img: "olive-section-b", caption: "Section B, with the courtyard at left", alt: "Short section looking the other way, with courtyard trees at left" }],
      ] },
      { title: "Plans", rows: [[
        { img: "olive-ground", caption: "Ground floor plan", alt: "Ground floor plan with a curved wall, stepping path and benches" },
        { img: "olive-second", caption: "Second floor plan", alt: "Second floor plan with rooms along the curved edge" },
      ]] },
      { title: "Place", rows: [[
        { img: "olive-court", caption: "Courtyard", alt: "Render of the courtyard with curved wood benches and a colonnade" },
        { img: "olive-hue", caption: "City in Hue: the main facade color of each building downtown", alt: "Map of downtown Eugene with each building filled with its facade color" },
      ]] },
    ],
  },
];
export const bySlug = (s?: string) => projects.find((p) => p.slug === s);
