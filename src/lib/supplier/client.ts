const BASE_URL = "https://flowseller-api.pe-supplykh.com/api/v1";
function apiKey(){const key=process.env.FLOWSELLER_API_KEY;if(!key)throw new Error("FLOWSELLER_API_KEY is not configured.");return key;}
async function request<T>(path:string,init:RequestInit={}):Promise<T>{
 const response=await fetch(`${BASE_URL}${path}`,{...init,headers:{Authorization:`Bearer ${apiKey()}`,Accept:"application/json","Content-Type":"application/json",...init.headers},cache:"no-store",signal:AbortSignal.timeout(20000)});
 const body=await response.text();let parsed:unknown;try{parsed=body?JSON.parse(body):null}catch{parsed=body}
 if(!response.ok)throw new Error(`Supplier API returned HTTP ${response.status}`);
 return parsed as T;
}
// Read-only methods are safe to use for connectivity and catalogue inspection.
// Order submission is deliberately not implemented until the supplier's exact request schema is verified.
export const supplierApi={
 products:()=>request<unknown>("/products"),
 product:(idOrSlug:string)=>request<unknown>(`/products/${encodeURIComponent(idOrSlug)}`),
 balance:()=>request<unknown>("/balance"),
 orders:()=>request<unknown>("/orders"),
 order:(id:string)=>request<unknown>(`/orders/${encodeURIComponent(id)}`)
};