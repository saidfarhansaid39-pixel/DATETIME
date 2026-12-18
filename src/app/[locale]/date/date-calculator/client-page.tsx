"use client";
import { useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function add(date: Date, days:number,weeks:number,months:number,years:number, sign:number){
  const d = new Date(date);
  d.setFullYear(d.getFullYear() + sign*years);
  d.setMonth(d.getMonth() + sign*months);
  d.setDate(d.getDate() + sign*(days + weeks*7));
  return d;
}
export default function DateCalcClient(){
  const [start,setStart]=useState(()=>new Date().toISOString().slice(0,10));
  const [days,setDays]=useState(0); const [weeks,setWeeks]=useState(0); const [months,setMonths]=useState(0); const [years,setYears]=useState(0);
  const [op,setOp]=useState<1|-1>(1);
  const base=new Date(start+"T00:00:00");
  const result=add(base,days,weeks,months,years,op);
  return (<div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
    <Breadcrumbs items={[{label:"Date",href:"/date"},{label:"Date Calculator"}]} className="mb-6" />
    <h1 className="text-3xl sm:text-4xl font-bold mb-4">Date Calculator</h1>
    <p className="text-muted-foreground mb-8">Add or subtract days, weeks, months, or years from a date.</p>
    <Card><CardContent className="p-6 space-y-4">
      <label className="text-sm block">Start date<Input type="date" value={start} onChange={e=>setStart(e.target.value)} /></label>
      <div className="flex gap-2"><Button variant={op===1?"default":"outline"} onClick={()=>setOp(1)}>Add (+)</Button><Button variant={op===-1?"default":"outline"} onClick={()=>setOp(-1)}>Subtract (-)</Button></div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <label className="text-sm">Days<Input type="number" value={days} onChange={e=>setDays(Number(e.target.value||0))} /></label>
        <label className="text-sm">Weeks<Input type="number" value={weeks} onChange={e=>setWeeks(Number(e.target.value||0))} /></label>
        <label className="text-sm">Months<Input type="number" value={months} onChange={e=>setMonths(Number(e.target.value||0))} /></label>
        <label className="text-sm">Years<Input type="number" value={years} onChange={e=>setYears(Number(e.target.value||0))} /></label>
      </div>
      <div className="rounded-xl bg-primary/5 border p-4 text-center"><p className="text-sm text-muted-foreground">Result</p><p className="text-2xl font-bold">{isNaN(result.getTime())?"-":result.toDateString()}</p></div>
    </CardContent></Card>
  </div>);
}
