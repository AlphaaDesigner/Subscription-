export type Product = {
  id: string; name: string; category: string; description: string;
  price: number; compareAt?: number; badge?: string; icon: string;
  accent: string; features: string[]; popular?: boolean;
};
export const products: Product[] = [
  { id:"chatgpt-plus", name:"ChatGPT Plus", category:"AI Assistants", description:"Get more done with advanced AI assistance, reasoning and creative workflows.", price:18, compareAt:22, badge:"Bestseller", icon:"✦", accent:"blue", features:["Advanced AI models","Faster responses","Creative and productivity tools"], popular:true },
  { id:"canva-pro", name:"Canva Pro", category:"Design & Creativity", description:"Create polished designs with premium templates, assets and brand tools.", price:12, compareAt:16, badge:"Popular", icon:"◈", accent:"sky", features:["Premium templates and assets","Brand tools","Background remover"], popular:true },
  { id:"capcut-pro", name:"CapCut Pro", category:"Video & Editing", description:"Unlock premium editing tools and effects for standout video content.", price:10, compareAt:14, icon:"▶", accent:"navy", features:["Premium effects","Advanced editing tools","Creative assets"], popular:true },
  { id:"gemini-advanced", name:"Gemini Advanced", category:"AI Assistants", description:"Explore powerful AI support for research, writing and everyday work.", price:16, compareAt:20, icon:"✧", accent:"blue", features:["Advanced AI assistance","Research and writing","Google ecosystem features"] },
  { id:"envato-elements", name:"Envato Elements", category:"Design & Creativity", description:"Discover creative assets for design, video, web and marketing projects.", price:15, compareAt:19, icon:"◆", accent:"sky", features:["Creative asset library","Design resources","Video and presentation assets"] },
  { id:"notion-plus", name:"Notion Plus", category:"Productivity", description:"Organise projects, notes and team knowledge in one flexible workspace.", price:9, compareAt:12, icon:"▦", accent:"navy", features:["Organised workspaces","Project planning","Knowledge management"] },
  { id:"elevenlabs", name:"ElevenLabs", category:"AI & Audio", description:"Create expressive AI voice experiences for content and production.", price:14, compareAt:18, icon:"〰", accent:"blue", features:["AI voice tools","Audio production","Creator workflows"] },
  { id:"adobe-creative", name:"Adobe Creative Cloud", category:"Design & Creativity", description:"Professional creative tools for image, video and design workflows.", price:24, compareAt:29, icon:"▣", accent:"sky", features:["Creative applications","Professional workflows","Design and media tools"] }
];
export const categories = [
  {name:"AI Assistants",icon:"✦",count:"AI tools"},
  {name:"Design & Creativity",icon:"◈",count:"Creative tools"},
  {name:"Video & Editing",icon:"▶",count:"Video tools"},
  {name:"Productivity",icon:"▦",count:"Work smarter"},
  {name:"AI & Audio",icon:"〰",count:"Voice and audio"}
];
export const formatPrice = (value:number, currency="USD") => new Intl.NumberFormat("en-US",{style:"currency",currency,maximumFractionDigits:2}).format(value);