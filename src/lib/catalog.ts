export type Product = {
  id: string; name: string; category: string; description: string;
  price: number; badge?: string; icon: string; image?: string;
  accent: string; features: string[]; popular?: boolean;
};
export const products: Product[] = [
  { id:"chatgpt-plus", name:"ChatGPT Plus", category:"AI Assistants", description:"Get more done with advanced AI assistance, reasoning and creative workflows.", price:18, badge:"Bestseller", icon:"✦", accent:"blue", features:["Advanced AI models","Faster responses","Creative and productivity tools"], popular:true },
  { id:"claude-pro", name:"Claude Pro", category:"AI Assistants", description:"Explore thoughtful AI assistance for writing, analysis, coding and complex tasks.", price:20, icon:"✧", accent:"navy", features:["Advanced AI assistance","Writing and analysis","Coding support"], popular:true },
  { id:"gemini-advanced", name:"Gemini Advanced", category:"AI Assistants", description:"Explore powerful AI support for research, writing and everyday work.", price:16, icon:"✧", accent:"blue", features:["Advanced AI assistance","Research and writing","Google ecosystem features"] },
  { id:"perplexity-pro", name:"Perplexity Pro", category:"Writing & Research", description:"Research topics with AI-assisted answers and discovery workflows.", price:20, icon:"⌕", accent:"sky", features:["AI-assisted research","Source discovery","Productivity workflows"] },
  { id:"canva-pro", name:"Canva Pro", category:"Design & Creativity", description:"Create polished designs with premium templates, assets and brand tools.", price:12, badge:"Popular", icon:"◈", accent:"sky", features:["Premium templates and assets","Brand tools","Background remover"], popular:true },
  { id:"midjourney", name:"Midjourney", category:"Design & Creativity", description:"Explore AI image creation for visual concepts, campaigns and creative ideas.", price:10, icon:"✺", accent:"blue", features:["AI image generation","Visual exploration","Creative concepting"] },
  { id:"envato-elements", name:"Envato Elements", category:"Design & Creativity", description:"Discover creative assets for design, video, web and marketing projects.", price:15, icon:"◆", accent:"sky", features:["Creative asset library","Design resources","Video and presentation assets"] },
  { id:"adobe-creative", name:"Adobe Creative Cloud", category:"Design & Creativity", description:"Professional creative tools for image, video and design workflows.", price:24, icon:"▣", accent:"sky", features:["Creative applications","Professional workflows","Design and media tools"] },
  { id:"capcut-pro", name:"CapCut Pro", category:"Video & Editing", description:"Unlock premium editing tools and effects for standout video content.", price:10, icon:"▶", accent:"navy", features:["Premium effects","Advanced editing tools","Creative assets"], popular:true },
  { id:"runway", name:"Runway", category:"Video & Editing", description:"Create and edit visual content with AI-powered video tools.", price:15, icon:"▰", accent:"blue", features:["AI video tools","Creative editing","Visual production"] },
  { id:"elevenlabs", name:"ElevenLabs", category:"AI & Audio", description:"Create expressive AI voice experiences for content and production.", price:14, icon:"〰", accent:"blue", features:["AI voice tools","Audio production","Creator workflows"] },
  { id:"notion-plus", name:"Notion Plus", category:"Productivity", description:"Organise projects, notes and team knowledge in one flexible workspace.", price:9, icon:"▦", accent:"navy", features:["Organised workspaces","Project planning","Knowledge management"] },
  { id:"grammarly-pro", name:"Grammarly Pro", category:"Writing & Research", description:"Improve clarity, tone and confidence across your everyday writing.", price:12, icon:"✎", accent:"blue", features:["Writing assistance","Tone suggestions","Editing support"] },
  { id:"microsoft-365", name:"Microsoft 365", category:"Business & Cloud", description:"Work with familiar productivity apps and cloud-based documents.", price:7, icon:"▦", accent:"sky", features:["Office productivity apps","Cloud document workflows","Personal productivity"] },
  { id:"cursor-pro", name:"Cursor Pro", category:"Developer Tools", description:"Accelerate software development with an AI-assisted code editor.", price:20, icon:"⌘", accent:"navy", features:["AI coding assistance","Codebase understanding","Developer productivity"] },
  { id:"github-copilot", name:"GitHub Copilot", category:"Developer Tools", description:"Get AI-powered coding suggestions and help inside your development workflow.", price:10, icon:"⌁", accent:"blue", features:["Code suggestions","Developer assistance","IDE workflow support"] },
  { id:"netflix", name:"Netflix", category:"Streaming & Entertainment", description:"Explore entertainment subscription options. Plan and regional availability must be confirmed.", price:8, icon:"N", accent:"navy", features:["Entertainment catalogue","Plan options subject to region","Availability confirmed before payment"] },
  { id:"spotify-premium", name:"Spotify Premium", category:"Streaming & Entertainment", description:"Explore premium music streaming options subject to regional availability.", price:6, icon:"♫", accent:"blue", features:["Music streaming","Premium listening options","Availability confirmed before payment"] },
  { id:"youtube-premium", name:"YouTube Premium", category:"Streaming & Entertainment", description:"Explore an ad-free video and music subscription option where available.", price:8, icon:"▷", accent:"sky", features:["Ad-free viewing option","Background playback where supported","Regional availability confirmation"] }
];
export const categories = [
  {name:"AI Assistants",icon:"✦",count:"AI tools"},
  {name:"Design & Creativity",icon:"◈",count:"Creative tools"},
  {name:"Video & Editing",icon:"▶",count:"Video tools"},
  {name:"Productivity",icon:"▦",count:"Work smarter"},
  {name:"AI & Audio",icon:"〰",count:"Voice and audio"},
  {name:"Writing & Research",icon:"✎",count:"Research and writing"},
  {name:"Developer Tools",icon:"⌘",count:"Build and code"},
  {name:"Business & Cloud",icon:"▤",count:"Work essentials"},
  {name:"Streaming & Entertainment",icon:"♫",count:"Entertainment"}
];
export const formatPrice = (value:number, currency="USD") => new Intl.NumberFormat("en-US",{style:"currency",currency,maximumFractionDigits:2}).format(value);
