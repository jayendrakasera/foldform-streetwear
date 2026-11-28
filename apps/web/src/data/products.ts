export type Product={id:string;name:string;category:"Tops"|"Bottoms"|"Outerwear";price:number;color:string;image:string;badge?:string};
export const initialProducts:Product[]=[
{id:"01",name:"Form Heavyweight Tee",category:"Tops",price:1499,color:"Chalk",image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",badge:"BESTSELLER"},
{id:"02",name:"Everyday Relaxed Hoodie",category:"Tops",price:3299,color:"Oat",image:"https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85"},
{id:"03",name:"Wide Form Cargo",category:"Bottoms",price:2799,color:"Stone",image:"https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=900&q=85",badge:"NEW"},
{id:"04",name:"Transit Overshirt",category:"Outerwear",price:3899,color:"Moss",image:"https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85"}];
export const formatPrice=(p:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(p);
