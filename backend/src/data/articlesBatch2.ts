
const author = "Frelbin Editorial Team";
const desk = "Frelbin Style Desk";

export const batch2 = [
  // 1. POWER DRESSING, REDEFINED (homepage featured)
  {
    slug: "power-dressing-redefined-the-oversized-suit-returns",
    title: "Power dressing, redefined: the oversized suit returns",
    category: "Fashion",
    tab: "Trends",
    featured: true,
    description:
      "A fresh perspective on modern tailoring, timeless silhouettes and effortless confidence.",
    author,
    publishedAt: new Date("2026-11-18"),
    readTime: "5 min read",
    hero: {
      image: "/images/hero/cover_story.png",
      alt: "A woman in an oversized black suit with a wrapped waist",
      caption: "An oversized black suit, wrapped at the waist with a tie belt.",
      credit: "",
    },
    blocks: [
      { type: "paragraph", text: "The oversized suit has come back, and this time it has nothing to prove. The shoulders are wide, the trousers fall in a long line and the jacket wraps instead of buttoning. It looks relaxed, and it also looks like the most authoritative thing in the room." },
      { type: "paragraph", text: "Here is why the shape works, and how to wear it without being swallowed by it." },
      { type: "heading", heading: "Volume With Control" },
      { type: "paragraph", text: "The secret of a good oversized suit is that something is always fitted. Here it is the waist, pulled in with a tie belt so that the volume above and below has a centre. Without that anchor, big tailoring turns shapeless." },
      { type: "paragraph", text: "Wide trousers with pleats at the front give the same effect lower down. They add movement as you walk, and the fabric falls in clean folds instead of clinging." },
      { type: "quote", text: "Big tailoring works when one part of the body is clearly defined. Choose the waist, and let the rest breathe.", by: desk },
      { type: "imageGallery", images: [
        { image: "/images/hero/cover_story.png", alt: "The wrapped jacket", caption: "The wrapped jacket, held at the waist with a tie." },
        { image: "/images/fashion/power_dressing.png", alt: "A brown suit", caption: "A softer version in brown, with the same easy line." },
      ] },
      { type: "splitSection", label: "The details", heading: "How to Wear It Without Looking Lost", text: "Choose the right size. Oversized does not mean the biggest size available. The shoulder seam should fall a little past your own, and the sleeves should end at the wrist bone or just below.\n\nKeep the inside simple. A fitted tee, a fine knit or a plain camisole gives the eye a still, quiet centre, and it stops the outfit from becoming too heavy.\n\nFinish with a sharp shoe. A pointed flat or a slim ankle boot balances the width of the trousers and keeps the whole look clean.", image: "/images/hero/cover_story.png", caption: "A pointed shoe balances the width of the trouser.", layout: "image-left" },
      { type: "image", image: "/images/fashion/style.png", alt: "A grey oversized suit", caption: "The same idea in soft grey, with the jacket worn open." },
      { type: "heading", heading: "Beyond the Office" },
      { type: "paragraph", text: "The suit works well outside work too. Wear the jacket over a slip dress for the evening, or split the set and pair the trousers with a plain tee. A good suit gives you three or four outfits." },
    ],
    products: [
      { name: "Oversized wrap blazer", image: "/images/hero/cover_story.png", price: "₹6,990", link: "#" },
      { name: "Wide pleated trousers", image: "/images/hero/cover_story.png", price: "₹3,490", link: "#" },
      { name: "Pointed leather flats", image: "/images/fashion/monochrome.png", price: "₹2,990", link: "#" },
    ],
    status: "published",
  },

  // 2. WIDE TROUSERS
  {
    slug: "why-everyone-is-wearing-wide-trousers",
    title: "Why everyone is wearing wide trousers",
    category: "Fashion",
    tab: "Trends",
    description:
      "From the street to the office, the wide trouser is replacing the skinny fit. Here is why, and how to wear it.",
    author,
    publishedAt: new Date("2026-11-18"),
    readTime: "4 min read",
    hero: {
      image: "/images/hero/cover_story.png",
      alt: "Wide black trousers with a wrapped jacket",
      caption: "Wide trousers fall in a long, clean line.",
      credit: "",
    },
    blocks: [
      { type: "paragraph", text: "A few years ago, the skinny trouser was the default. Today the wide leg has replaced it almost everywhere, and the reason is simple: it is comfortable, it flatters most shapes and it looks considered with very little effort." },
      { type: "paragraph", text: "If you are still deciding, here is what makes the shape work and how to wear it well." },
      { type: "heading", heading: "Why It Works" },
      { type: "paragraph", text: "A wide leg falls straight from the hip, which lengthens the line of the leg and gives you room to move. It suits most heights when the hem is right, and it makes even a plain top look intentional." },
      { type: "paragraph", text: "It is also forgiving. The fabric skims the body instead of clinging, so it stays comfortable through a long day, from the commute to dinner." },
      { type: "quote", text: "The trouser you want is the one you forget you are wearing.", by: desk },
      { type: "imageGallery", images: [
        { image: "/images/hero/cover_story.png", alt: "Wide black trousers", caption: "Wide black trousers with a fitted waist." },
        { image: "/images/fashion/white_shirt.png", alt: "Wide white trousers", caption: "The same shape in white, for a lighter look." },
      ] },
      { type: "splitSection", label: "The details", heading: "Getting the Fit Right", text: "Start with the rise. A high waist keeps the proportions balanced and makes the leg look longer.\n\nThen check the length. The hem should just skim the top of your shoe, or fall to the floor if you wear a heel. A hem that stops halfway looks accidental.\n\nChoose a fabric with a little weight, such as a wool blend, a heavy crepe or a thick cotton, so the trouser falls instead of clinging.", image: "/images/hero/cover_story.png", caption: "A high waist and a long hem.", layout: "image-left" },
      { type: "image", image: "/images/fashion/power_dressing.png", alt: "Wide trousers in brown", caption: "In a warm tone, the wide trouser works for daytime too." },
      { type: "heading", heading: "What to Wear on Top" },
      { type: "paragraph", text: "Balance the volume with something fitted: a snug knit, a tucked shirt or a short jacket. If the top is also loose, add a belt to bring back a waist." },
    ],
    products: [
      { name: "High-waist wide trousers", image: "/images/hero/cover_story.png", price: "₹3,290", link: "#" },
      { name: "Fitted knit top", image: "/images/fashion/power_dressing.png", price: "₹1,790", link: "#" },
    ],
    status: "published",
  },

  // 3. THE TEN-MINUTE GLOW ROUTINE
  {
    slug: "the-ten-minute-glow-routine",
    title: "The ten-minute glow routine",
    category: "Beauty",
    tab: "Skin",
    description:
      "A short morning routine for fresh, healthy-looking skin, built from steps that take minutes and a few products.",
    author,
    publishedAt: new Date("2026-11-17"),
    readTime: "4 min read",
    hero: {
      image: "/images/magazine/beauty.png",
      alt: "A woman with soft, glowing skin and gold jewellery",
      caption: "Fresh skin, soft colour and a few gold details.",
      credit: "",
    },
    blocks: [
      { type: "paragraph", text: "A glowing look rarely comes from a long routine. It comes from doing a few simple things regularly and doing them in the right order. This routine takes about ten minutes and uses products you probably already own." },
      { type: "paragraph", text: "Skin varies from person to person, so treat this as a framework. If you have a skin condition or a reaction to any product, speak to a dermatologist." },
      { type: "heading", heading: "The Four Steps" },
      { type: "paragraph", text: "Begin with a gentle cleanser. Massage it in for about thirty seconds, rinse with lukewarm water and pat the skin dry. Hot water and hard rubbing can leave the skin feeling tight." },
      { type: "paragraph", text: "Next, apply a hydrating serum or essence to damp skin. Then a light moisturiser, and finally sunscreen. Sunscreen is the step that protects everything else, so do not skip it, even on cloudy days." },
      { type: "quote", text: "Glow is mostly consistency. A simple routine done every day beats an elaborate one done on weekends.", by: desk },
      { type: "imageGallery", images: [
        { image: "/images/magazine/beauty.png", alt: "Fresh skin", caption: "Skin that looks hydrated and rested." },
        { image: "/images/celeb-style/accessories.png", alt: "A glowing finish", caption: "A touch of highlighter on the cheekbones lifts the look." },
      ] },
      { type: "splitSection", label: "The details", heading: "Small Habits That Show", text: "Drink water through the day and sleep as regularly as you can. Both show on the skin faster than most products do.\n\nUse a cream or balm on the lips and keep a little on the cheekbones for a soft, healthy shine.\n\nChange one thing at a time. If you add three new products on the same day and the skin reacts, you will not know which one caused it.", image: "/images/magazine/beauty.png", caption: "Healthy-looking skin starts with simple habits.", layout: "image-left" },
      { type: "image", image: "/images/fashion/accessories.png", alt: "A fresh finish", caption: "Keep the rest of the look simple and let the skin show." },
      { type: "heading", heading: "Finishing in Two Minutes" },
      { type: "paragraph", text: "For the final touch, add a little cream blush to the cheeks, brush the brows into place and finish with a lip balm. The whole look stays natural, and you are ready to leave." },
    ],
    products: [],
    status: "published",
  },

  // 4. SOFT POWER: THE NEW SKIN RITUAL
  {
    slug: "soft-power-the-new-skin-ritual",
    title: "Soft power: the new skin ritual",
    category: "Beauty",
    tab: "Skin",
    description:
      "Glossy, healthy and effortless: what a calmer skincare ritual looks like, and how to build one.",
    author,
    publishedAt: new Date("2026-11-17"),
    readTime: "5 min read",
    hero: {
      image: "/images/magazine/beauty.png",
      alt: "A close portrait with natural, glossy skin",
      caption: "Natural, glossy skin with very little on it.",
      credit: "",
    },
    blocks: [
      { type: "paragraph", text: "The skin look of the moment is soft: glossy without being wet, even without being flat and healthy-looking instead of heavily covered. It comes from a calmer approach to skincare, one that does less and does it better." },
      { type: "paragraph", text: "Here is what that ritual looks like, and why fewer steps can give a better result." },
      { type: "heading", heading: "Do Less, Better" },
      { type: "paragraph", text: "The old idea was that more products meant better skin. The newer idea is to protect the skin barrier: cleanse gently, hydrate well and avoid overloading the skin with strong actives all at once." },
      { type: "paragraph", text: "Introduce strong ingredients such as exfoliating acids or retinoids slowly, one at a time, and patch test first. If your skin stings or turns red, stop and ask a professional." },
      { type: "quote", text: "A calm skin barrier does more for a glow than any single product.", by: desk },
      { type: "imageGallery", images: [
        { image: "/images/magazine/beauty.png", alt: "Soft skin", caption: "A soft, even finish with a little natural shine." },
        { image: "/images/fashion/accessories.png", alt: "Skin and gold", caption: "Gold jewellery looks best against skin that is left natural." },
      ] },
      { type: "splitSection", label: "The ritual", heading: "A Simple Morning and Evening", text: "In the morning, cleanse lightly or just rinse, apply a hydrating serum, moisturise and finish with sunscreen.\n\nIn the evening, remove sunscreen and makeup with a gentle cleanser, apply your treatment product if you use one and finish with a richer moisturiser.\n\nOnce or twice a week, add a hydrating mask or a gentle exfoliant, depending on what your skin tolerates. Skip it if your skin feels sensitive.", image: "/images/magazine/beauty.png", caption: "Fewer steps, done consistently.", layout: "image-left" },
      { type: "image", image: "/images/celeb-style/accessories.png", alt: "A glowing complexion", caption: "A glowing complexion needs very little else." },
      { type: "heading", heading: "Makeup That Lets It Show" },
      { type: "paragraph", text: "On top, keep makeup light. A skin tint instead of foundation, cream blush and a clear brow gel let the skin come through, and they move naturally through the day." },
    ],
    products: [],
    status: "published",
  },

  // 5. GOLD, PEARLS AND BARE SKIN
  {
    slug: "gold-pearls-and-bare-skin",
    title: "Gold, pearls and bare skin",
    category: "Beauty",
    tab: "Products",
    description:
      "Layering jewellery for the modern minimalist: how to mix gold and pearls without overdoing it.",
    author,
    publishedAt: new Date("2026-11-16"),
    readTime: "4 min read",
    hero: {
      image: "/images/magazine/beauty.png",
      alt: "Gold rings, pearls and chain bracelets on a hand",
      caption: "Pearl and gold rings, with a bar chain across the hand.",
      credit: "",
    },
    blocks: [
      { type: "paragraph", text: "Gold and pearls have always worked together, and the newest way to wear them is with almost nothing else. Bare skin, a clean neckline and a handful of well-chosen pieces make the jewellery the whole look." },
      { type: "paragraph", text: "Here is how to layer them so the result looks considered, not crowded." },
      { type: "heading", heading: "Mixing Gold and Pearls" },
      { type: "paragraph", text: "Pearls bring softness and gold brings warmth, so they balance each other. Try a pearl stacking ring beside a thin gold band, or a pearl earring with a gold hoop on the other ear." },
      { type: "paragraph", text: "Vary the scale. One chunky piece beside two delicate ones gives the eye a place to start, and the delicate pieces keep it from feeling heavy." },
      { type: "quote", text: "Layering is about contrast: something bold, something fine and a little space around both.", by: desk },
      { type: "imageGallery", images: [
        { image: "/images/magazine/beauty.png", alt: "Stacked rings", caption: "Stacked rings in gold and pearl." },
        { image: "/images/fashion/accessories.png", alt: "Layered chains", caption: "Chains in three lengths for the neckline." },
      ] },
      { type: "splitSection", label: "The details", heading: "Building the Stack", text: "Start with a base. Wear a fine chain close to the collarbone, then add a second chain a little longer and a third with a pendant.\n\nOn the hand, mix rings on different fingers instead of stacking them all on one. A bar bracelet or a hand chain across the back of the hand is a bolder finish.\n\nKeep the metals consistent. Warm gold with pearls looks soft, and a mix of yellow and white gold looks busy unless it is done on purpose.", image: "/images/magazine/beauty.png", caption: "Rings on different fingers, with a hand chain.", layout: "image-left" },
      { type: "image", image: "/images/celeb-style/accessories.png", alt: "A statement necklace", caption: "A single statement piece can replace the whole stack." },
      { type: "heading", heading: "Care and Storage" },
      { type: "paragraph", text: "Pearls are delicate. Put them on after perfume and hairspray, wipe them with a soft cloth and store them separately from harder jewellery, which can scratch them." },
    ],
    products: [
      { name: "Pearl stacking ring", image: "/images/magazine/beauty.png", price: "₹1,499", link: "#" },
      { name: "Gold bar bracelet", image: "/images/magazine/beauty.png", price: "₹2,190", link: "#" },
      { name: "Layered gold chain", image: "/images/fashion/accessories.png", price: "₹1,890", link: "#" },
    ],
    status: "published",
  },

  // 6. ISLAND DIARY
  {
    slug: "island-diary-a-week-off-the-grid",
    title: "Island Diary: a week off the grid",
    category: "Travel",
    tab: "Must See",
    description:
      "What a slow week on an island can look like: how to pack, where to spend your time and what to leave behind.",
    author,
    publishedAt: new Date("2026-11-17"),
    readTime: "5 min read",
    hero: {
      image: "/images/hero/hero.png",
      alt: "A woman in black under a tall stone arcade",
      caption: "Long afternoon light under a stone arcade.",
      credit: "",
    },
    blocks: [
      { type: "paragraph", text: "There is a particular kind of rest that only comes when your phone has nothing to say. A week off the grid, on a quiet island or a coastal stay, gives you a different sense of time, and it starts with a lighter bag." },
      { type: "paragraph", text: "This is a guide to packing and planning a slow week, whatever island you choose." },
      { type: "heading", heading: "Pack Light, Pack Well" },
      { type: "paragraph", text: "Choose pieces that work together. Two or three tops, a pair of light trousers, a loose dress, a swimsuit and a jacket for the evenings cover most days, and they all pair with the same sandals and one bag." },
      { type: "paragraph", text: "Stick to a small palette of neutrals, such as sand, white and olive. Everything mixes, so you can dress without thinking, and it all looks good in photographs." },
      { type: "quote", text: "The best trips leave room. Plan one thing a day and let the rest happen.", by: desk },
      { type: "imageGallery", images: [
        { image: "/images/hero/hero.png", alt: "Light and shadow", caption: "Afternoon light through stone arches." },
        { image: "/images/magazine/travel.png", alt: "Warm walls", caption: "Warm walls and soft colours set the mood." },
      ] },
      { type: "splitSection", label: "The details", heading: "Making the Week Work", text: "Tell the people who need to know that you will be unreachable, and set an out-of-office message. It is easier to stay offline when nobody expects an answer.\n\nBook the basics ahead, such as the stay and the transport to it, and leave the rest open. Ask locally for the best places to eat, because they are rarely the ones in guides.\n\nCarry a paper book, a notebook and a small first-aid kit. They will serve you better than another screen.", image: "/images/hero/hero.png", caption: "A slow week starts with a lighter plan.", layout: "image-left" },
      { type: "image", image: "/images/magazine/travel.png", alt: "A quiet corner", caption: "Find a quiet corner, and stay a while." },
      { type: "heading", heading: "Coming Home" },
      { type: "paragraph", text: "Give yourself a day at the end of the trip before you return to work. It makes the transition gentler, and the calm lasts longer." },
    ],
    products: [
      { name: "Canvas and leather tote", image: "/images/magazine/leather_tote.png", price: "₹3,290", link: "#" },
      { name: "Linen jacket", image: "/images/magazine/travel.png", price: "₹4,490", link: "#" },
    ],
    status: "published",
  },

  // 7. THREE SLOW DAYS AMONG TERRACOTTA WALLS
  {
    slug: "three-slow-days-among-terracotta-walls",
    title: "Three slow days among terracotta walls",
    category: "Travel",
    tab: "Domestic",
    description:
      "Where to stay, what to wear and what to bring home from a long weekend among warm, sun-faded walls.",
    author,
    publishedAt: new Date("2026-11-16"),
    readTime: "5 min read",
    hero: {
      image: "/images/magazine/travel.png",
      alt: "A woman in a tan blazer and jeans against a terracotta wall",
      caption: "A tan blazer and light denim against a warm terracotta wall.",
      credit: "",
    },
    blocks: [
      { type: "paragraph", text: "Some places ask you to hurry, and others ask you to stay. A town of terracotta walls, shuttered windows and narrow lanes belongs to the second kind, and three slow days are enough to feel the difference." },
      { type: "paragraph", text: "Here is how to spend them, and what to wear as you walk around." },
      { type: "heading", heading: "Day by Day" },
      { type: "paragraph", text: "On the first day, walk without a plan. Follow the lanes, stop in the shade and let the town show you its rhythm. Save the museums and the long lunches for later." },
      { type: "paragraph", text: "On the second, choose one thing to see well, such as a market, a fort or a craft workshop, and spend the whole morning there. In the afternoon, rest. Everyone else does." },
      { type: "quote", text: "In a warm place, the day has a shape: early mornings, long middles and golden evenings.", by: desk },
      { type: "imageGallery", images: [
        { image: "/images/magazine/travel.png", alt: "Terracotta walls", caption: "Terracotta walls look their best in the late afternoon." },
        { image: "/images/magazine/leather_tote.png", alt: "A leather tote", caption: "A canvas and leather tote holds everything for the day." },
      ] },
      { type: "splitSection", label: "What to wear", heading: "Dressing for the Heat", text: "Choose breathable fabrics: linen, cotton and light denim keep you cool and look better as the day goes on.\n\nA blazer in a warm tan or camel is useful for cooler evenings and sits well against terracotta tones.\n\nFinish with comfortable shoes for cobbled lanes and a bag that closes. You will be walking more than you plan.", image: "/images/magazine/travel.png", caption: "Warm neutrals suit warm places.", layout: "image-left" },
      { type: "image", image: "/images/hero/hero.png", alt: "Stone arches", caption: "Shade and stone arches are a welcome stop in the afternoon." },
      { type: "heading", heading: "What to Bring Home" },
      { type: "paragraph", text: "Buy one good thing made by hand, such as a woven textile, a ceramic piece or a small leather item. It will remind you of the place for longer than any souvenir." },
    ],
    products: [
      { name: "Tan structured blazer", image: "/images/magazine/travel.png", price: "₹5,990", link: "#" },
      { name: "Canvas and leather tote", image: "/images/magazine/leather_tote.png", price: "₹3,290", link: "#" },
    ],
    status: "published",
  },

  // 8. THE ART OF FEELING YOUR BEST
  {
    slug: "the-art-of-feeling-your-best",
    title: "The art of feeling your best",
    category: "Wellness",
    tab: "De-stress",
    description:
      "Small, steady habits that help you feel more like yourself, without a strict plan or a long list of rules.",
    author,
    publishedAt: new Date("2026-11-17"),
    readTime: "5 min read",
    hero: {
      image: "/images/magazine/wellness.png",
      alt: "A woman in red mid-stride on a city street",
      caption: "Moving through the day with a little more ease.",
      credit: "",
    },
    blocks: [
      { type: "paragraph", text: "Feeling your best is rarely about a dramatic change. It is built from small things repeated often: sleep, movement, food you enjoy and a few minutes that belong only to you." },
      { type: "paragraph", text: "This is general lifestyle advice, not medical advice. If you have a health concern, speak to a doctor or another qualified professional." },
      { type: "heading", heading: "Start With the Basics" },
      { type: "paragraph", text: "Go to bed and wake up at roughly the same time. A steady sleep pattern affects mood and energy more than most people expect, and it makes every other habit easier." },
      { type: "paragraph", text: "Add some movement you actually like. A walk after lunch, a short stretch in the morning or a dance in the kitchen all count. The best routine is the one you will do." },
      { type: "quote", text: "Do the small thing today. It matters more than the perfect plan you start on Monday.", by: desk },
      { type: "imageGallery", images: [
        { image: "/images/magazine/wellness.png", alt: "Moving with ease", caption: "A brisk walk can change the whole day." },
        { image: "/images/magazine/travel.png", alt: "A quiet moment", caption: "Time outdoors helps most people reset." },
      ] },
      { type: "splitSection", label: "The details", heading: "Five Minutes That Make a Difference", text: "Take five minutes in the morning before you reach for your phone. Stretch, breathe slowly or sit with a cup of tea.\n\nStep outside at least once a day. Natural light and fresh air help most people feel more awake and calm.\n\nLeave a gap in the evening between work and rest. A short walk, a bath or a book tells the body that the day is over.", image: "/images/magazine/wellness.png", caption: "Give the day a gentle start and a gentle end.", layout: "image-left" },
      { type: "image", image: "/images/magazine/travel.png", alt: "A calm setting", caption: "A calm place helps, but it can be a corner of your home." },
      { type: "heading", heading: "Be Kind About the Rest" },
      { type: "paragraph", text: "Some days the routine will slip. That is normal. Return to it the next day without guilt, because kindness toward yourself is part of what makes habits last." },
    ],
    products: [],
    status: "published",
  },

  // 9. MOVE TO FEEL GOOD, NOT TO PUNISH
  {
    slug: "move-to-feel-good-not-to-punish",
    title: "Move to feel good, not to punish",
    category: "Wellness",
    tab: "Fitness",
    description:
      "A gentler approach to exercise: how to build a routine that you enjoy and can keep up.",
    author,
    publishedAt: new Date("2026-11-16"),
    readTime: "5 min read",
    hero: {
      image: "/images/magazine/wellness.png",
      alt: "A woman in a red dress walking confidently",
      caption: "Movement that feels like energy, not a chore.",
      credit: "",
    },
    blocks: [
      { type: "paragraph", text: "Exercise is often framed as a punishment for what we ate or how we look. That idea makes people quit. A kinder approach starts from a different question: how do you want to feel after you move?" },
      { type: "paragraph", text: "This is general guidance. If you have a health condition, are pregnant or are returning from an injury, check with a doctor before starting a new routine." },
      { type: "heading", heading: "Choose Movement You Enjoy" },
      { type: "paragraph", text: "Walking, swimming, cycling, dance, yoga, strength training: the best choice is the one you look forward to. Enjoyment is what keeps a routine going after the first excited week." },
      { type: "paragraph", text: "Start small and build slowly. Twenty minutes, three times a week, is a real routine, and it is easier to keep than an hour every day." },
      { type: "quote", text: "If you dread your workout, change the workout. Do not give up on movement.", by: desk },
      { type: "imageGallery", images: [
        { image: "/images/magazine/wellness.png", alt: "Walking with confidence", caption: "A brisk walk is movement, and it counts." },
        { image: "/images/fashion/red_dress.png", alt: "Moving freely", caption: "Dance is movement too, and it is hard to be in a bad mood while doing it." },
      ] },
      { type: "splitSection", label: "The details", heading: "Making It Last", text: "Put it in your calendar like any other appointment. A fixed time makes it more likely to happen.\n\nFind a partner or a group if you enjoy company. A friend waiting for you at the gate or in the park is a strong reason to turn up.\n\nListen to your body. Rest is part of training, and pain is a signal to stop and check, not to push through.", image: "/images/magazine/wellness.png", caption: "Consistency matters more than intensity.", layout: "image-left" },
      { type: "image", image: "/images/hero/hero.png", alt: "Space to move", caption: "Open space and good light make any walk better." },
      { type: "heading", heading: "Measure What Matters" },
      { type: "paragraph", text: "Instead of weighing yourself, notice how you sleep, how much energy you have and how your mood holds up. Those changes show up first, and they are what makes the effort feel worth it." },
    ],
    products: [],
    status: "published",
  },

  // 10. THIS WEEK'S HOROSCOPE
  {
    slug: "this-week-s-horoscope-by-sign",
    title: "This week’s horoscope, by sign",
    category: "Horoscope",
    description:
      "A light-hearted guide to the week ahead for every sign, with a little advice for love, work and rest. For entertainment only.",
    author,
    publishedAt: new Date("2026-11-18"),
    readTime: "4 min read",
    hero: {
      image: "/images/magazine/horoscope.png",
      alt: "An illustrated horoscope pattern with the twelve zodiac signs",
      caption: "The twelve signs, and a little guidance for the week.",
      credit: "",
    },
    blocks: [
      { type: "paragraph", text: "A new week is a good moment to pause and think about what you want from it. Horoscopes will not tell you what to do, but they can be a pleasant prompt to reflect on love, work and rest. Read this one in that spirit, as entertainment and not as advice." },
      { type: "heading", heading: "Aries, Leo and Sagittarius" },
      { type: "paragraph", text: "Energy runs high this week. Use it on something you have been putting off, and try not to rush the conversations that matter. A slower reply will serve you better than a fast one. Aries, start the project. Leo, share the credit. Sagittarius, say yes to an invitation." },
      { type: "heading", heading: "Taurus, Virgo and Capricorn" },
      { type: "paragraph", text: "Steady progress is the theme. Small, practical steps at work will add up, and a tidy home will help your mind settle. Taurus, treat yourself to something comfortable. Virgo, leave the list unfinished once. Capricorn, ask for the help you need." },
      { type: "quote", text: "The week rewards small, kind choices more than big promises.", by: desk },
      { type: "heading", heading: "Gemini, Libra and Aquarius" },
      { type: "paragraph", text: "Conversation is your strength this week. Call the friend you have been meaning to, and listen as much as you talk. Gemini, write down the idea. Libra, make the decision you have been weighing. Aquarius, reach out to someone new." },
      { type: "heading", heading: "Cancer, Scorpio and Pisces" },
      { type: "paragraph", text: "Feelings run deep, and rest is the best medicine. Protect some quiet time and be gentle with yourself. Cancer, stay close to home. Scorpio, let something go. Pisces, make something with your hands." },
      { type: "imageGallery", images: [
        { image: "/images/magazine/horoscope.png", alt: "The zodiac signs", caption: "Twelve signs, twelve small prompts for the week." },
        { image: "/images/magazine/wellness.png", alt: "A calm moment", caption: "Whatever your sign, make time for something calm." },
      ] },
    ],
    products: [],
    status: "published",
  },
];