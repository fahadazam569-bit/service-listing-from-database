require("dotenv").config();
const mongoose = require("mongoose");
const Service = require("./models/Service");

const services = [
  {
    title: "Web Design & Development",
    description:
      "We craft stunning, responsive websites tailored to your brand identity. From landing pages to full-scale web applications, our team delivers pixel-perfect designs with seamless user experiences.",
    icon: "fas fa-laptop-code",
    category: "web",
    features: ["Responsive Design", "SEO Optimized", "Fast Loading", "Custom CMS"],
    price: "Rs. 4,000 – 5,000",
  },
  {
    title: "Mobile App Development",
    description:
      "Build powerful cross-platform mobile applications for iOS and Android. We leverage React Native and Flutter to deliver native-like performance with a single codebase.",
    icon: "fas fa-mobile-alt",
    category: "mobile",
    features: ["iOS & Android", "Offline Support", "Push Notifications", "App Store Deployment"],
    price: "Rs. 1,000 – 10,000",
  },
  {
    title: "Cloud Infrastructure & DevOps",
    description:
      "Scalable cloud solutions on AWS, GCP, and Azure. We handle CI/CD pipelines, containerization with Docker & Kubernetes, and 24/7 infrastructure monitoring.",
    icon: "fas fa-cloud",
    category: "cloud",
    features: ["AWS / GCP / Azure", "Docker & Kubernetes", "CI/CD Pipelines", "Auto Scaling"],
    price: "Rs. 300 / month",
  },
  {
    title: "UI/UX Design",
    description:
      "User-centered design solutions that convert visitors into customers. We deliver wireframes, prototypes, and high-fidelity mockups using Figma and Adobe XD.",
    icon: "fas fa-paint-brush",
    category: "design",
    features: ["Wireframing", "Prototyping", "User Research", "Design Systems"],
    price: "Rs. 200 – 2,000",
  },
  {
    title: "SEO & Digital Marketing",
    description:
      "Drive organic traffic and grow your online presence. Our SEO specialists use data-driven strategies including keyword research, on-page optimization, and backlink building.",
    icon: "fas fa-chart-line",
    category: "marketing",
    features: ["Keyword Research", "On-Page SEO", "Link Building", "Monthly Reports"],
    price: "Rs. 150 / month",
  },
  {
    title: "Cybersecurity Consulting",
    description:
      "Protect your business from evolving cyber threats. We offer penetration testing, vulnerability assessments, security audits, and employee security training programs.",
    icon: "fas fa-shield-alt",
    category: "security",
    features: ["Pen Testing", "Vulnerability Assessment", "Security Audit", "Compliance"],
    price: "Rs. 500 – 3,000",
  },
  {
    title: "E-Commerce Solutions",
    description:
      "Launch and scale your online store with powerful e-commerce platforms. We build custom Shopify, WooCommerce, and headless commerce solutions with payment gateway integration.",
    icon: "fas fa-shopping-cart",
    category: "web",
    features: ["Payment Integration", "Inventory Management", "Order Tracking", "Analytics"],
    price: "Rs. 800 – 6,000",
  },
  {
    title: "Data Analytics & BI",
    description:
      "Transform raw data into actionable insights. We build custom dashboards, data pipelines, and business intelligence solutions using Power BI, Tableau, and Python.",
    icon: "fas fa-database",
    category: "data",
    features: ["Custom Dashboards", "Data Pipelines", "Predictive Analytics", "Reporting"],
    price: "Rs. 400 – 4,000",
  },
  {
    title: "AI & Machine Learning",
    description:
      "Leverage the power of artificial intelligence to automate processes and gain competitive advantage. We build recommendation engines, NLP models, and computer vision solutions.",
    icon: "fas fa-robot",
    category: "data",
    features: ["ML Models", "NLP Solutions", "Computer Vision", "AI Integration"],
    price: "Rs. 1,500 – 15,000",
  },
  {
    title: "Brand Identity Design",
    description:
      "Create a memorable brand that resonates with your audience. We design logos, color palettes, typography systems, and complete brand guidelines for consistency across all channels.",
    icon: "fas fa-id-badge",
    category: "design",
    features: ["Logo Design", "Brand Guidelines", "Color Palette", "Typography"],
    price: "Rs. 300 – 2,500",
  },
  {
    title: "Social Media Management",
    description:
      "Grow your social media presence with consistent, engaging content. We manage your accounts, create content calendars, run paid ad campaigns, and track performance metrics.",
    icon: "fas fa-share-alt",
    category: "marketing",
    features: ["Content Creation", "Paid Ads", "Community Management", "Analytics"],
    price: "Rs. 200 / month",
  },
  {
    title: "IT Support & Maintenance",
    description:
      "Reliable IT support to keep your systems running smoothly. We offer help desk services, hardware/software maintenance, network setup, and proactive system monitoring.",
    icon: "fas fa-tools",
    category: "cloud",
    features: ["Help Desk", "Remote Support", "Network Setup", "Proactive Monitoring"],
    price: "Rs. 100 / month",
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    await Service.deleteMany({});
    console.log("🗑️  Cleared existing services");

    const inserted = await Service.insertMany(services);
    console.log(`🌱 Seeded ${inserted.length} services successfully`);

    mongoose.connection.close();
    console.log("🔌 Connection closed");
  } catch (err) {
    console.error("❌ Seeding failed:", err.message);
    process.exit(1);
  }
}

seed();
