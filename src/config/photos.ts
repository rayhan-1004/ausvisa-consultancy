/**
 * Site photography. Every file in /public/images is a real photograph used
 * under the Unsplash License (free for commercial use). The source photo ID is
 * kept next to each entry so it can be traced or swapped later.
 */
export interface SitePhoto {
  src: string;
  alt: string;
  /** CSS object-position that keeps the subject in frame when cropped. */
  position: string;
}

export const photos = {
  // unsplash: photo-1506973035872-a4ec16b8e8d9
  harbourFerry: {
    src: "/images/sydney-harbour-ferry.jpg",
    alt: "Ferries crossing Sydney Harbour beside the Opera House",
    position: "50% 0%",
  },
  // unsplash: photo-1523482580672-f109ba8cb9be
  operaDusk: {
    src: "/images/sydney-opera-dusk.jpg",
    alt: "Sydney Opera House lit up at dusk",
    position: "70% 60%",
  },
  // unsplash: photo-1549180030-48bf079fb38a
  operaReflection: {
    src: "/images/sydney-opera-reflection.jpg",
    alt: "Sydney Opera House reflected in still water",
    position: "100% 60%",
  },
  // unsplash: photo-1514395462725-fb4566210144
  flindersTram: {
    src: "/images/melbourne-flinders-tram.jpg",
    alt: "A tram passing Flinders Street Station in Melbourne",
    position: "40% 50%",
  },
  // unsplash: photo-1545044846-351ba102b6d5
  melbourneYarra: {
    src: "/images/melbourne-yarra.jpg",
    alt: "Princes Bridge and the Melbourne skyline over the Yarra River",
    position: "50% 60%",
  },
  // unsplash: photo-1530276371031-2511efff9d5a
  sydneyStreet: {
    src: "/images/sydney-street.jpg",
    alt: "Tram tracks running down a street in central Sydney",
    position: "50% 60%",
  },
  // unsplash: photo-1494233892892-84542a694e72
  coastRoad: {
    src: "/images/coast-road.jpg",
    alt: "A coastal road between cliffs and the ocean in New South Wales",
    position: "50% 45%",
  },
  // unsplash: photo-1529108190281-9a4f620bc2d8
  uluru: {
    src: "/images/uluru.jpg",
    alt: "Uluru under a wide sky in the Northern Territory",
    position: "70% 60%",
  },
  // unsplash: photo-1523240795612-9a054b0db644
  studentsLibrary: {
    src: "/images/students-library.jpg",
    alt: "Students working together around a laptop in a library",
    position: "55% 60%",
  },
  // unsplash: photo-1498243691581-b145c3f54a5a
  libraryAisle: {
    src: "/images/library-aisle.jpg",
    alt: "An aisle between tall library shelves",
    position: "50% 60%",
  },
  // unsplash: photo-1511895426328-dc8714191300
  familyBeach: {
    src: "/images/family-beach.jpg",
    alt: "A large family holding hands on a beach at sunset",
    position: "45% 85%",
  },
  // unsplash: photo-1551836022-d5d88e9218df
  consultation: {
    src: "/images/consultation.jpg",
    alt: "Two people talking through paperwork at a desk",
    position: "50% 40%",
  },
  // unsplash: photo-1450101499163-c8848c66ca85
  signing: {
    src: "/images/signing-documents.jpg",
    alt: "A person filling in a paper form",
    position: "40% 50%",
  },
} satisfies Record<string, SitePhoto>;

const blogPhotos: Record<string, SitePhoto> = {
  "Student Visa": photos.studentsLibrary,
  "Skilled Migration": photos.melbourneYarra,
  "Visitor Visa": photos.uluru,
  "IELTS/PTE Tips": photos.libraryAisle,
  "Employer Sponsored": photos.sydneyStreet,
  "Family Visa": photos.familyBeach,
};

export function photoForBlogCategory(category: string | null): SitePhoto {
  return (category && blogPhotos[category]) || photos.harbourFerry;
}
