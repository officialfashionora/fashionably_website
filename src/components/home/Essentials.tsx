
// import Image from "next/image";
// import Link from "next/link";
// import Container from "@/components/ui/Container";
// import Reveal from "@/components/ui/Reveal";
// import { essentialsStories } from "@/data/content";

// export default function Essentials() {
//   return (
//     <section className="border-t border-line bg-white py-12 sm:py-14 md:py-16">
//       <Container>
//         {/* SECTION HEADING */}
//         <Reveal>
//           <div className="mb-7 flex flex-wrap items-end justify-between gap-4 pt-4 sm:mb-9 md:mb-10">
//             <h2 className="font-display text-4xl leading-none tracking-tight sm:text-5xl md:text-6xl">
//               The <i>Essentials</i>
//             </h2>

//             <p className="max-w-[270px] text-xs leading-relaxed text-muted sm:text-sm">
//               Four categories we return to every season,
//               chosen by our editors.
//             </p>
//           </div>
//         </Reveal>

//         {/* ESSENTIALS CARDS */}
//         <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 md:grid-cols-4 md:gap-5">
//           {essentialsStories.map((story, index) => (
//             <Reveal
//               key={story.title}
//               delay={index * 120}
//               className="min-w-0"
//             >
//               <article className="group min-w-0">
//                 {/* IMAGE */}
//                 <Link
//                   href={story.href}
//                   aria-label={`Explore ${story.title}`}
//                   className="relative block aspect-[4/5] overflow-hidden bg-mist"
//                 >
//                   <Image
//                     src={story.image}
//                     alt={story.title}
//                     fill
//                     quality={90}
//                     sizes="(max-width: 640px) 46vw, (max-width: 1024px) 23vw, 25vw"
//                     style={{ objectPosition: story.imagePosition }}
//                     className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
//                   />
//                 </Link>

//                 {/* TITLE AND ARROW */}
//                 <div className="mt-2 flex items-center justify-between gap-2">
//                   <h3 className="font-display text-xl leading-tight sm:text-2xl">
//                     {story.title}
//                   </h3>

//                   <Link
//                     href={story.href}
//                     aria-label={`Explore ${story.title}`}
//                     className="shrink-0 text-sm transition-transform duration-300 group-hover:translate-x-1"
//                   >
//                     ↗
//                   </Link>
//                 </div>

//                 {/* DESCRIPTION */}
//                 <p className="mt-1 text-[10px] leading-relaxed text-muted sm:text-xs">
//                   {story.description}
//                 </p>
//               </article>
//             </Reveal>
//           ))}
//         </div>
//       </Container>
//     </section>
//   );
// }
