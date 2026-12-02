const author = "Frelbin Editorial Team";
const desk = "Frelbin Style Desk";

export const batch3 = [
  // 1. SNEAKER EDITS
  {
    slug: "sneaker-edits",
    title: "Sneaker Edits",
    category: "Web Stories",
    webStory: true,
    description:
      "Everyday sneakers, edited into easy looks: how to wear a clean pair with denim, tailoring and dresses.",
    author,
    publishedAt: new Date("2026-11-18"),
    readTime: "3 min read",
    hero: {
      image: "/images/hero/edit_side2.png",
      alt: "A striped sweater with wide-leg jeans on a city street",
      caption: "A striped knit and wide denim, the easiest outfit to pair with a clean sneaker.",
      credit: "",
    },
    blocks: [
      {
        type: "paragraph",
        text: "A good pair of sneakers does more work than almost anything else in a wardrobe. It makes a long day of walking comfortable, and the right pair also makes an outfit look current. The key is to treat the sneaker as part of the look, not as an afterthought.",
      },
      {
        type: "heading",
        heading: "Three Easy Pairings",
      },
      {
        type: "paragraph",
        text: "With wide denim, choose a low, slim sneaker in white or cream. The clean shape balances the jeans and keeps the outfit light.",
      },
      {
        type: "paragraph",
        text: "With tailoring, a plain leather sneaker softens sharp trousers and a blazer. It looks modern and relaxed while still feeling pulled together.",
      },
      {
        type: "quote",
        text: "One clean pair, kept clean, will outlast five trend pairs.",
        by: desk,
      },
      {
        type: "imageGallery",
        images: [
          {
            image: "/images/hero/edit_side2.png",
            alt: "Knit and denim",
            caption: "A striped knit and wide jeans with a low white sneaker.",
          },
          {
            image: "/images/hero/edit_side.png",
            alt: "A blazer and light denim",
            caption: "A blazer with light denim, where a sneaker keeps the look easy.",
          },
        ],
      },
      {
        type: "splitSection",
        label: "The details",
        heading: "Choosing the Right Pair",
        text: "Choose a simple shape in a neutral colour, such as white, cream, grey or black. It will work with most of your wardrobe and will not date quickly.\n\nLook for comfortable materials. Leather and sturdy canvas hold their shape and clean up easily.\n\nClean them regularly. A soft brush, mild soap and water help white sneakers stay fresh.",
        image: "/images/hero/edit_side2.png",
        caption: "A clean, simple pair works with everything.",
        layout: "image-left",
      },
      {
        type: "image",
        image: "/images/fashion/style.png",
        alt: "A grey suit with sneakers",
        caption: "Even a suit works with a clean sneaker when the trouser length is right.",
      },
      {
        type: "heading",
        heading: "The Length Rule",
      },
      {
        type: "paragraph",
        text: "Check the hem. Trousers that just touch the top of the sneaker look intentional. If they bunch or drag, a small turn-up at the ankle can make all the difference.",
      },
    ],
    products: [],
    status: "published",
  },

  // 2. SUMMER GLOW
  {
    slug: "summer-glow",
    title: "Summer Glow",
    category: "Web Stories",
    webStory: true,
    description:
      "Light, bright beauty for warm days: a fresh finish, a few gold details and sunscreen you will actually wear.",
    author,
    publishedAt: new Date("2026-11-17"),
    readTime: "3 min read",
    hero: {
      image: "/images/magazine/beauty.png",
      alt: "A close portrait with fresh skin and gold jewellery",
      caption: "Fresh skin, soft colour and gold jewellery.",
      credit: "",
    },
    blocks: [
      {
        type: "paragraph",
        text: "In warm weather, heavy makeup can feel like too much. The look that works is lighter: hydrated skin, a little colour on the cheeks and lips, and a few shiny details in gold.",
      },
      {
        type: "heading",
        heading: "Start With Skin",
      },
      {
        type: "paragraph",
        text: "Choose lighter textures. A gel moisturiser and lightweight sunscreen feel comfortable in the heat and sit well under makeup. Reapply sunscreen as directed on its label.",
      },
      {
        type: "paragraph",
        text: "Replace heavy foundation with a skin tint or a little concealer where you need it. The result looks fresh and feels lighter.",
      },
      {
        type: "quote",
        text: "In summer, the goal is skin that looks like skin, only a little more rested.",
        by: desk,
      },
      {
        type: "imageGallery",
        images: [
          {
            image: "/images/magazine/beauty.png",
            alt: "Fresh skin",
            caption: "A skin tint, a little blush and a glossy lip.",
          },
          {
            image: "/images/fashion/accessories.png",
            alt: "Gold chains",
            caption: "Gold chains add a simple finishing touch.",
          },
        ],
      },
      {
        type: "splitSection",
        label: "The details",
        heading: "Colour in the Right Places",
        text: "Choose cream products. Cream blush and tinted lip balm blend easily with your fingers and look natural in warm light.\n\nKeep eyes simple. A little mascara or a warm wash of colour on the lid is enough.\n\nFinish with a touch of highlighter on the cheekbones. A small amount catches the light without looking heavy.",
        image: "/images/magazine/beauty.png",
        caption: "Cream colour, applied with the fingers.",
        layout: "image-left",
      },
      {
        type: "image",
        image: "/images/celeb-style/accessories.png",
        alt: "Bold jewellery",
        caption: "A bold piece of jewellery needs very little else.",
      },
      {
        type: "heading",
        heading: "Keep It Fresh",
      },
      {
        type: "paragraph",
        text: "Keep your skincare routine simple and consistent. Fresh-looking skin starts with the basics, and the rest is a little colour.",
      },
    ],
    products: [
      {
        name: "Pearl stacking ring",
        image: "/images/magazine/beauty.png",
        price: "₹1,499",
        link: "#",
      },
      {
        name: "Layered gold chain",
        image: "/images/fashion/accessories.png",
        price: "₹1,890",
        link: "#",
      },
    ],
    status: "published",
  },

  // 3. ISLAND DIARY
  // This is a separate Web Story from the full Island Diary article.
  {
    slug: "island-diary",
    title: "Island Diary",
    category: "Web Stories",
    webStory: true,
    description:
      "Soft, easy dressing for a slow island week, told as a short diary, day by day.",
    author,
    publishedAt: new Date("2026-11-17"),
    readTime: "3 min read",
    hero: {
      image: "/images/magazine/travel.png",
      alt: "A woman in a tan blazer and light jeans against a warm wall",
      caption: "A tan blazer and light denim for cooler evenings.",
      credit: "",
    },
    blocks: [
      {
        type: "paragraph",
        text: "Imagine a week where the plan is to have no plan. Five days of slow mornings, simple outfits and long evenings make the perfect island escape.",
      },
      {
        type: "heading",
        heading: "Days One to Three",
      },
      {
        type: "paragraph",
        text: "Day one: arrive, unpack almost nothing and wear light trousers, a linen shirt and flat sandals. Day two is for the sea, a loose dress over a swimsuit and a favourite hat.",
      },
      {
        type: "paragraph",
        text: "Day three: take a slow walk to the market, then settle in for a long lunch. A cotton shirt knotted at the waist and a roomy tote are all you need.",
      },
      {
        type: "quote",
        text: "The best holiday outfit is the one you stop thinking about by lunchtime.",
        by: desk,
      },
      {
        type: "imageGallery",
        images: [
          {
            image: "/images/magazine/travel.png",
            alt: "A blazer and denim",
            caption: "A tan blazer over light denim for cooler evenings.",
          },
          {
            image: "/images/magazine/leather_tote.png",
            alt: "A canvas and leather tote",
            caption: "A roomy tote carries everything the day needs.",
          },
        ],
      },
      {
        type: "splitSection",
        label: "The details",
        heading: "Days Four and Five",
        text: "Day four brings a little rain, so the afternoon is for reading indoors. The blazer comes out for the first time.\n\nDay five is kept for doing nothing in particular: a swim, a nap and a walk along the shore.\n\nFor the last evening, pack a simple dress, a little jewellery and a light wrap.",
        image: "/images/hero/hero.png",
        caption: "Light, stone and a slow afternoon.",
        layout: "image-left",
      },
      {
        type: "image",
        image: "/images/hero/hero.png",
        alt: "Stone arches in afternoon light",
        caption: "Long shadows under the arches, the best hour of the day.",
      },
      {
        type: "heading",
        heading: "Taking It Home",
      },
      {
        type: "paragraph",
        text: "The point of an island week is not what you wear. It is how little you need, and how much better a simple wardrobe can feel.",
      },
    ],
    products: [
      {
        name: "Canvas and leather tote",
        image: "/images/magazine/leather_tote.png",
        price: "₹3,290",
        link: "#",
      },
      {
        name: "Tan structured blazer",
        image: "/images/magazine/travel.png",
        price: "₹5,990",
        link: "#",
      },
    ],
    status: "published",
  },

  // 4. CELEB MORNING
  {
    slug: "celeb-morning",
    title: "Celeb Morning",
    category: "Web Stories",
    webStory: true,
    description:
      "A celebrity-style morning, broken down into simple steps you can try, from skin to outfit.",
    author,
    publishedAt: new Date("2026-11-17"),
    readTime: "3 min read",
    hero: {
      image: "/images/magazine/horoscope.png",
      alt: "A portrait with long, glossy hair and a pink feathered wrap",
      caption: "Glossy hair, glowing skin and one bold layer.",
      credit: "",
    },
    blocks: [
      {
        type: "paragraph",
        text: "A celebrity-inspired morning is all about a polished but effortless finish: glowing skin, a calm start and an outfit that feels considered. This is a style guide, not a report on anyone's actual routine.",
      },
      {
        type: "heading",
        heading: "The First Hour",
      },
      {
        type: "paragraph",
        text: "Start with water and a little quiet. A few minutes without your phone and a gentle stretch can set a calmer pace for the day.",
      },
      {
        type: "paragraph",
        text: "Next, keep skincare simple: a gentle cleanse, hydrating serum, moisturiser and sunscreen. A few consistent steps are often enough.",
      },
      {
        type: "quote",
        text: "A look that seems effortless usually comes from a calm morning.",
        by: desk,
      },
      {
        type: "imageGallery",
        images: [
          {
            image: "/images/magazine/horoscope.png",
            alt: "Glossy hair",
            caption: "Healthy-looking hair is the base of the look.",
          },
          {
            image: "/images/magazine/beauty.png",
            alt: "Fresh skin",
            caption: "Skin that looks rested, with soft colour.",
          },
        ],
      },
      {
        type: "splitSection",
        label: "The details",
        heading: "Hair, Makeup and One Bold Layer",
        text: "Hair first. Use a little serum on the ends and gently comb through to keep it smooth.\n\nKeep makeup soft. A skin tint, cream blush and a neutral lip are enough.\n\nChoose one bold layer: a statement coat, a rich colour or a dramatic wrap. Let it be the focus of the outfit.",
        image: "/images/magazine/horoscope.png",
        caption: "One bold layer, and everything else kept calm.",
        layout: "image-left",
      },
      {
        type: "image",
        image: "/images/celeb-style/red_carpet.png",
        alt: "A red carpet look",
        caption: "One strong idea can make the whole look.",
      },
      {
        type: "heading",
        heading: "Leaving the House",
      },
      {
        type: "paragraph",
        text: "Before you leave, check the outfit in a mirror, then take one thing away. It is the quickest way to move from trying hard to looking easy.",
      },
    ],
    products: [],
    status: "published",
  },

  // 5. YOGA
  {
    slug: "yoga",
    title: "Yoga",
    category: "Web Stories",
    webStory: true,
    description:
      "A gentle practice for body and mind: how to begin yoga at home, and how to keep it going.",
    author,
    publishedAt: new Date("2026-11-17"),
    readTime: "3 min read",
    hero: {
      image: "/images/magazine/wellness.png",
      alt: "A woman moving freely",
      caption: "Move freely, breathe and take your time.",
      credit: "",
    },
    blocks: [
      {
        type: "paragraph",
        text: "Yoga does not require flexibility, special clothes or a studio. It asks for a little space, a few minutes and some attention to your breath. That is why it is one of the easiest practices to begin.",
      },
      {
        type: "paragraph",
        text: "If you have an injury, are pregnant or have a health condition, check with a qualified healthcare professional before beginning a new practice.",
      },
      {
        type: "heading",
        heading: "Start Small",
      },
      {
        type: "paragraph",
        text: "Ten minutes is enough. Choose a quiet spot, spread a mat or thick towel and begin with a few slow breaths. Notice how you feel before you move.",
      },
      {
        type: "paragraph",
        text: "Try a few gentle movements, such as cat-cow stretches and child's pose. Move only within a comfortable range and stop if you feel pain.",
      },
      {
        type: "quote",
        text: "The practice is not in how far you reach. It is in how closely you listen.",
        by: desk,
      },
      {
        type: "imageGallery",
        images: [
          {
            image: "/images/magazine/wellness.png",
            alt: "Moving freely",
            caption: "Movement that feels easy, and not forced.",
          },
          {
            image: "/images/hero/hero.png",
            alt: "A quiet space",
            caption: "A quiet, uncluttered space makes it easier to begin.",
          },
        ],
      },
      {
        type: "splitSection",
        label: "The details",
        heading: "Making It a Habit",
        text: "Choose a regular time. Early morning works for many people, while an evening session helps others wind down.\n\nKeep the setup simple. Leave your mat somewhere visible and wear whatever lets you move comfortably.\n\nFocus on your breath. Consistency matters more than how deep a stretch looks.",
        image: "/images/magazine/wellness.png",
        caption: "Consistency matters more than depth.",
        layout: "image-left",
      },
      {
        type: "image",
        image: "/images/magazine/travel.png",
        alt: "A calm moment",
        caption: "Even a few minutes outdoors can help you reset.",
      },
      {
        type: "heading",
        heading: "Close With Rest",
      },
      {
        type: "paragraph",
        text: "End with a minute or two of stillness. Lie down, close your eyes and let your breathing settle. Give yourself time to rest before returning to the day.",
      },
    ],
    products: [],
    status: "published",
  },
];
