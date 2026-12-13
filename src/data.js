const t=(slug,name,about,skills,outcome)=>({slug,name,about,skills:skills.split(", "),outcome});
export const tracks=[
t("web","Web Development","Build fast, responsive websites and full-stack web apps from scratch.","HTML, CSS, JavaScript, React, Node.js, MongoDB","Launch a complete MERN project for your portfolio."),
t("app","App Development","Design and build mobile apps for Android and iOS.","JavaScript, React Native, REST APIs, Firebase","Publish-ready mobile app prototype."),
t("software","Software Development","Learn programming fundamentals through to complete software systems.","OOP, Data Structures, Databases, Git","A working software product with documentation."),
t("ai","Artificial Intelligence","Apply machine learning and AI tools to real business problems.","Python, Machine Learning, LLM APIs, Prompt Engineering","An AI-powered project you can demo."),
t("cyber","Cyber Security","Learn how systems and websites are attacked and how to defend them.","Networking, Linux, OWASP Top 10, Ethical Hacking basics","A security assessment report on a practice target."),
t("uiux","UI/UX Design","Design clear, attractive interfaces people enjoy using.","Figma, Wireframing, Prototyping, Design Systems","A full web and app design case study."),
t("graphic","Graphic Designing","Create brand identities and social media designs.","Photoshop, Illustrator, Branding, Typography","A brand kit and social media portfolio."),
t("wordpress","WordPress Development","Build business websites quickly with WordPress.","Themes, Plugins, Elementor, WooCommerce","A live business website."),
t("shopify","Shopify Development","Set up and customize professional online stores.","Store setup, Liquid, Payments, Apps","A fully configured Shopify store."),
t("marketing","Digital Marketing","Reach and convert customers online.","Meta Ads, Google Ads, Analytics, Email marketing","A real campaign plan with reporting."),
t("social","Social Media Marketing","Grow audiences with content that performs.","Content planning, Reels, Community, Insights","A 30-day content calendar."),
t("seo","SEO","Rank higher on Google and bring in organic traffic.","Keyword research, On-page SEO, Backlinks, Audits","An SEO audit and strategy for a live site."),
t("data","Data Analytics","Turn raw data into insights and dashboards.","Excel, SQL, Python, Power BI","A dashboard built on a real dataset."),
t("cloud","Cloud and DevOps","Deploy and run applications reliably in the cloud.","Linux, Docker, CI/CD, Cloud basics","A deployed app with an automated pipeline."),
t("video","Video Editing","Edit reels, ads and YouTube videos professionally.","Premiere Pro, After Effects, Motion graphics","A showreel of edited videos."),
t("trading","Trading","Learn market analysis and risk management. Profits are never guaranteed.","Chart reading, Technical analysis, Risk management","A documented trading plan.")];
export const universities=["NUST","Quaid-i-Azam University","FAST-NUCES","COMSATS","Air University","Bahria University","IIUI","NUML","Riphah","PMAS Arid Agriculture","UET Taxila","UET Lahore","LUMS","University of the Punjab","Other"];
