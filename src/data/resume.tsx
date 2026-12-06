import { Icons } from "@/components/icons";
import { FileTextIcon, HomeIcon, NotebookIcon } from "lucide-react";

export const DATA = {
  name: "Amal Raj K V",
  initials: "AK",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.r6t9.space",
  location: "Kochi, Kerala, India",
  locationLink:
    "https://www.google.com/maps/search/?api=1&query=Kochi,+Kerala,+India",
  description:
    "Software Developer building web and mobile apps with React, Next.js and React Native. I like turning ideas into things people can actually use.",
  summary:
    "I'm Amal Raj K V, a Computer Science graduate (B.Sc., 2026) based in Kochi and building web and mobile apps. I'm looking for a software developer role where I can ship useful products and keep learning fast.\n\nMy GitHub is where I learn in public — full-stack web and mobile apps, Go tooling, and machine-learning experiments. I work with React, Next.js, React Native, TypeScript, REST APIs and databases, and enjoy the whole loop from interface to backend. I'm especially interested in AI-powered applications and tools like the ChatGPT and Claude APIs.",
  avatarUrl: "/me.jpg",
  skills: [
    { name: "JavaScript", logo: "/skills/javascript.svg" },
    { name: "TypeScript", logo: "/skills/typescript.svg" },
    { name: "Python", logo: "/skills/python.svg" },
    { name: "Go", logo: "/skills/go.svg" },
    { name: "React", logo: "/skills/react.svg" },
    { name: "Next.js", logo: "/skills/nextjs.svg" },
    { name: "React Native", logo: "/skills/reactnative.svg" },
    { name: "Expo", logo: "/skills/expo.svg" },
    { name: "HTML", logo: "/skills/html5.svg" },
    { name: "CSS", logo: "/skills/css.svg" },
    { name: "Tailwind CSS", logo: "/skills/tailwindcss.svg" },
    { name: "Node.js", logo: "/skills/nodejs.svg" },
    { name: "Express.js", logo: "/skills/express.svg" },
    { name: "REST APIs", logo: "/skills/rest-api.svg" },
    { name: "PostgreSQL", logo: "/skills/postgresql.svg" },
    { name: "Supabase", logo: "/skills/supabase.svg" },
    { name: "MongoDB", logo: "/skills/mongodb.svg" },
    { name: "Prisma", logo: "/skills/prisma.svg" },
    { name: "Firebase", logo: "/skills/firebase.svg" },
    { name: "Docker", logo: "/skills/docker.svg" },
    { name: "Linux", logo: "/skills/linux.svg" },
    { name: "Cloudinary", logo: "/skills/cloudinary.svg" },
    { name: "Git", logo: "/skills/git.svg" },
    { name: "GitHub", logo: "/skills/github.svg" },
    { name: "Vercel", logo: "/skills/vercel.svg" },
    { name: "Figma", logo: "/skills/figma.svg" },
    { name: "AI Integration", logo: "/skills/ai-integration.svg" },
  ],
  navbar: [
    { href: "/", icon: HomeIcon, label: "Home" },
    { href: "/blog", icon: NotebookIcon, label: "Blog" },
  ],
  contact: {
    email: "amalrxj@protonmail.com",
    tel: "+91 6238795470",
    social: {
      GitHub: {
        name: "GitHub",
        url: "https://github.com/RexSixT9",
        icon: Icons.github,
        navbar: true,
      },
      LinkedIn: {
        name: "LinkedIn",
        url: "https://linkedin.com/in/amalrxj",
        icon: Icons.linkedin,
        navbar: true,
      },
      email: {
        name: "Send Email",
        url: "mailto:amalrxj@protonmail.com",
        icon: Icons.email,
        navbar: false,
      },
    },
  },
  education: [
    {
      school: "Government College Kasaragod",
      href: "https://gck.ac.in",
      degree: "B.Sc. in Computer Science",
      logoUrl: "/education/gck.png",
      start: "June 2023",
      end: "March 2026",
    },
    {
      school: "Luminar Technolab",
      href: "https://luminartechnolab.com/",
      degree: "Full Stack Development Course (MERN Stack)",
      logoUrl: "/education/luminar.png",
      start: "6-month course",
      end: "",
    },
  ],
  projects: [
    {
      title: "DealDrop",
      href: "https://deals.r6t9.space",
      dates: "Web App",
      description:
        "Track product prices by URL, with price history and email alerts when prices drop. Integrated Firecrawl for product data, Supabase for auth and storage, and scheduled price checks with Resend email notifications.",
      technologies: [
        "Next.js",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Supabase",
        "Firecrawl",
        "Resend",
      ],
      links: [
        {
          type: "Website",
          href: "https://deals.r6t9.space",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/RexSixT9/dealdrop",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Case study",
          href: "/blog/dealdrop-price-tracker",
          icon: <FileTextIcon className="size-3" />,
        },
      ],
      image: "/projects/dealdrop.png",
      video: "",
    },
    {
      title: "E-commerce Mobile App",
      href: "https://github.com/RexSixT9/ecommerce-app",
      dates: "Mobile App",
      description:
        "A mobile shopping app with product search, cart, wishlist and order placement, connected to REST APIs with authentication and a MongoDB backend.",
      technologies: ["React Native", "Expo", "TypeScript", "Express.js", "MongoDB"],
      links: [
        {
          type: "Source",
          href: "https://github.com/RexSixT9/ecommerce-app",
          icon: <Icons.github className="size-3" />,
        },
      ],
      image: "",
      video: "",
    },
    {
      title: "Columnly",
      href: "https://github.com/RexSixT9/columnly-frontend",
      dates: "Full-stack Web App",
      description:
        "A blogging platform with reader, user and admin roles and token-based authentication. Built an admin dashboard with blog CRUD, a rich-text editor, a draft/publish workflow and image uploads.",
      technologies: ["React", "TypeScript", "Express.js", "MongoDB", "Cloudinary"],
      links: [
        {
          type: "Frontend",
          href: "https://github.com/RexSixT9/columnly-frontend",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "API",
          href: "https://github.com/RexSixT9/columnly-api",
          icon: <Icons.github className="size-3" />,
        },
      ],
      image: "/projects/columnly.png",
      video: "",
    },
    {
      title: "Book Recommendation System",
      href: "",
      dates: "Research",
      description:
        "Explored a hybrid book recommender combining LightGCN with book metadata, evaluated with Precision@K, Recall@K and NDCG@K.",
      technologies: ["Python", "PyTorch", "LightGCN"],
      links: [],
      image: "",
      video: "",
    },
  ],
} as const;
