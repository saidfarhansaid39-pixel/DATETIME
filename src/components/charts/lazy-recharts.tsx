"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

type RechartsComponent = ComponentType<Record<string, unknown>>;

function lazyRecharts(name: string): RechartsComponent {
  return dynamic(
    () =>
      import("recharts").then((mod) => ({
        default: (mod as unknown as Record<string, RechartsComponent>)[name],
      })),
    { ssr: false, loading: () => null }
  ) as RechartsComponent;
}

export const Area = lazyRecharts("Area");
export const AreaChart = lazyRecharts("AreaChart");
export const Bar = lazyRecharts("Bar");
export const BarChart = lazyRecharts("BarChart");
export const CartesianGrid = lazyRecharts("CartesianGrid");
export const ComposedChart = lazyRecharts("ComposedChart");
export const Legend = lazyRecharts("Legend");
export const Line = lazyRecharts("Line");
export const LineChart = lazyRecharts("LineChart");
export const ReferenceLine = lazyRecharts("ReferenceLine");
export const ResponsiveContainer = lazyRecharts("ResponsiveContainer");
export const Tooltip = lazyRecharts("Tooltip");
export const XAxis = lazyRecharts("XAxis");
export const YAxis = lazyRecharts("YAxis");
