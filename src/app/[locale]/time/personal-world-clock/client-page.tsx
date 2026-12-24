"use client";
import { useEffect, useMemo, useState } from "react";
import { useNow } from "@/hooks/use-now";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cities } from "@/lib/data";

type Item = { slug:string; name:string; timezone:string; countryCode:string };
const KEY="uh_personal_world_clock";
export default function Client(){
  const t = useTranslations("time");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [q,setQ]=useState(""); const [items,setItems]=useState<Item[]>([]); const now = useNow(1000);
  useEffect(()=>{
    let cancelled=false;
    Promise.resolve().then(()=>{
      if(cancelled) return;
      try{ const raw=localStorage.getItem(KEY); if(raw) setItems(JSON.parse(raw) as Item[]); }catch{}
    });
    return ()=>{cancelled=true;};
  },[]);

  const save=(next:Item[])=>{ setItems(next); try{ localStorage.setItem(KEY, JSON.stringify(next)); }catch{} };
  const results = useMemo(()=> q.trim().length<2?[]:cities.filter(c=>`${c.name} ${c.countryCode} ${c.timezone}`.toLowerCase().includes(q.toLowerCase())).slice(0,8),[q]);
  const add=(c:(typeof cities)[number])=>{ if(items.some(i=>i.slug===c.slug)) return; save([...items,{slug:c.slug,name:c.name,timezone:c.timezone,countryCode:c.countryCode}]); setQ(""); };
  const remove=(slug:string)=>save(items.filter(i=>i.slug!==slug));
  return (<div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
    <Breadcrumbs items={[{label:commonT("nav.time"),href:"/time"},{label:t("personalWorldClock")}]} className="mb-6" />
    <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("personalWorldClock")}</h1>
    <p className="text-muted-foreground mb-6">{t("personalWorldClockDesc")}</p>
    <Card className="mb-6"><CardContent className="p-4 space-y-3"><label className="text-sm block">{te("addCity")}<Input value={q} onChange={e=>setQ(e.target.value)} placeholder={te("searchCity")} /></label>
      {results.length>0 && <div className="border rounded-lg divide-y">{results.map(c=>(<button key={c.slug} className="w-full text-left px-3 py-2 hover:bg-accent text-sm" onClick={()=>add(c)}>{c.name} <span className="text-muted-foreground">({c.countryCode}, {c.timezone})</span></button>))}</div>}
    </CardContent></Card>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.map(i=>{ const time=new Intl.DateTimeFormat(undefined,{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false,timeZone:i.timezone}).format(now); const date=new Intl.DateTimeFormat(undefined,{weekday:"short",month:"short",day:"numeric",timeZone:i.timezone}).format(now); return (<Card key={i.slug}><CardContent className="p-4"><div className="flex justify-between gap-2"><div><p className="font-semibold">{i.name}</p><p className="text-xs text-muted-foreground">{i.countryCode} · {i.timezone}</p></div><Button size="sm" variant="ghost" onClick={()=>remove(i.slug)}>{te("remove")}</Button></div><p className="text-2xl font-mono font-bold mt-3 tabular-nums">{time}</p><p className="text-sm text-muted-foreground">{date}</p></CardContent></Card>); })}</div>
    {items.length===0 && <p className="text-sm text-muted-foreground">{te("noCitiesYet")}</p>}
  </div>);
}
