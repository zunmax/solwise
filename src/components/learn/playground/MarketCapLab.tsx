"use client";

import { useState } from "react";
import { formatUsd } from "@/lib/format";
import { Lab, Readout, Slider } from "./parts";

const millions = (value: number) => (value >= 1000 ? `${value / 1000}B` : `${value}M`);

/** Price times coins: slide either one and watch the market cap, and how far a $100k buy goes in a small or a big coin. */
export function MarketCapLab() {
  const [price, setPrice] = useState(2);
  const [supply, setSupply] = useState(1);
  const cap = price * supply * 1e6;
  const buyShare = (100_000 / cap) * 100;
  return (
    <Lab
      intro="A coin's market cap is its price times how many of its coins are in circulation. Slide both and watch it change."
      controls={
        <>
          <Slider label="Price of one coin" value={price} min={0.1} max={50} step={0.1} display={`$${price.toFixed(2)}`} onChange={setPrice} />
          <Slider label="Coins in circulation" value={supply} min={1} max={1000} step={1} display={millions(supply)} onChange={setSupply} />
        </>
      }
      result={
        <Readout
          label="Market cap"
          value={formatUsd(cap)}
          tone="brand"
          say={`$${price.toFixed(2)} × ${millions(supply)} coins = ${formatUsd(cap)}. A $100k buy is ${buyShare >= 1 ? `${buyShare.toFixed(1)}%` : "less than 1%"} of it, so ${buyShare >= 1 ? "it could move the price a lot if little of the coin trades" : "it barely moves the price"}.`}
        />
      }
    />
  );
}
