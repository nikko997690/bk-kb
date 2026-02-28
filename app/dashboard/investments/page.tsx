"use client";

import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/session";
import prisma from "@/lib/prisma";

interface AssetPrice {
  id: string;
  symbol: string;
  name: string;
  price: number;
}

export default function InvestmentsPage({ searchParams }: { searchParams?: { impersonate?: string } }) {
  const [user, setUser] = useState<any>(null);
  const [assets, setAssets] = useState<AssetPrice[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [portfolio, setPortfolio] = useState<any[]>([]);

  useEffect(() => {
    async function loadUser() {
      const res = await fetch(`/api/auth/me?impersonate=${searchParams?.impersonate||""}`);
      const u = await res.json();
      setUser(u);
    }
    loadUser();
  }, [searchParams]);

  useEffect(() => {
    async function loadPrices() {
      // fetch crypto prices from CoinGecko and static for stocks
      const res = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd");
      const data = await res.json();
      const list: AssetPrice[] = [
        { id: "bitcoin", symbol: "BTC", name: "Bitcoin", price: data.bitcoin.usd },
        { id: "ethereum", symbol: "ETH", name: "Ethereum", price: data.ethereum.usd },
        { id: "aapl", symbol: "AAPL", name: "Apple", price: 150 },
        { id: "tsla", symbol: "TSLA", name: "Tesla", price: 200 },
        { id: "amzn", symbol: "AMZN", name: "Amazon", price: 100 },
      ];
      setAssets(list);
    }
    loadPrices();
  }, []);

  useEffect(() => {
    async function loadPortfolio() {
      if (!user) return;
      const res = await fetch(`/api/portfolio?userId=${user.id}`);
      const data = await res.json();
      setPortfolio(data || []);
      // compute USD balance based on securities
      let total = 0;
      for (const p of data || []) {
        const assetInfo = assets.find((a) => a.id === p.assetId);
        if (assetInfo) {
          total += parseFloat(p.quantity) * assetInfo.price;
        }
      }
      setBalance(total);
    }
    loadPortfolio();
  }, [user, assets]);

  const handleBuy = async (assetId: string, amt: number) => {
    if (!user) return;
    await fetch('/api/invest/buy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, assetId, amount: amt }),
    });
    // refresh
    window.location.reload();
  };

  const handleSell = async (assetId: string, qty: number) => {
    if (!user) return;
    // selling: we simply decrement quantity and credit USD at current price (not implemented price fetch)
    await fetch('/api/invest/sell', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, assetId, quantity: qty }),
    });
    window.location.reload();
  };

  if (!user) return <p>Loading...</p>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-4">Investments</h1>
      <div className="mb-4">
        <span className="font-bold">USD Balance:</span> ${balance.toFixed(2)}
      </div>
      <table className="w-full table-auto border-collapse mb-6">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2">Asset</th>
            <th className="p-2">Price (USD)</th>
            <th className="p-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {assets.map((a) => (
            <tr key={a.id} className="border-b">
              <td className="p-2">{a.name}</td>
              <td className="p-2">${a.price}</td>
              <td className="p-2">
                <button
                  onClick={() => {
                    const amt = prompt('Amount USD to spend?');
                    if (amt) handleBuy(a.id, parseFloat(amt));
                  }}
                  className="bg-green-500 text-white px-3 py-1 rounded text-sm"
                >
                  Buy
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="text-xl font-semibold mb-2">Your Portfolio</h2>
      {portfolio.length === 0 ? (
        <p>No positions yet.</p>
      ) : (
        <table className="w-full table-auto border-collapse mb-6">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2">Asset</th>
              <th className="p-2">Qty</th>
              <th className="p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {portfolio.map((p) => (
              <tr key={p.id} className="border-b">
                <td className="p-2">{assets.find(a=>a.id===p.assetId)?.name || p.assetId}</td>
                <td className="p-2">{p.quantity}</td>
                <td className="p-2">
                  <button
                    onClick={() => {
                      const amt = prompt('Quantity to sell?');
                      if (amt) {
                        handleSell(p.assetId, parseFloat(amt));
                      }
                    }}
                    className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                  >
                    Sell
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
