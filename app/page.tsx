"use client";

import { useEffect, useState } from "react";
import playersData from "@/data/players.json";

const initialFranchises = [
  { name: "ROYAL CHALLENGERS", logo: "/franchises/royalchallengers.jpg", purse: 25000 },
  { name: "BULLS", logo: "/franchises/bulls.jpg", purse: 25000 },
  { name: "SEA LIONS", logo: "/franchises/sealions.jpg", purse: 25000 },
  { name: "DRAGONS", logo: "/franchises/dragons.jpg", purse: 25000 },
  { name: "PANTHERS", logo: "/franchises/panthers.jpg", purse: 25000 },
  { name: "GLADIATORS", logo: "/franchises/gladiators.jpg", purse: 25000 },
  { name: "WARRIORS", logo: "/franchises/warriors.jpg", purse: 25000 },
  { name: "KINGS", logo: "/franchises/kings.jpg", purse: 25000 },
];

const DEFAULT_BASE_PRICE = 1000;
const BID_INCREMENT = 500;
const INITIAL_BIDDING_AMOUNT = 1000;

export default function HomePage() {
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [auctionLog, setAuctionLog] = useState([]);
  const [franchiseData, setFranchiseData] = useState(initialFranchises);

  
  const [currentBid, setCurrentBid] = useState(INITIAL_BIDDING_AMOUNT);
  const [highestBidder, setHighestBidder] = useState(null); 
  const [soldStatus, setSoldStatus] = useState(null); 

  const currentPlayer = playersData.length > 0 ? playersData[currentPlayerIndex] : null;

  const nextPlayer = () => {
    if (playersData.length > 0) {
      const nextIndex = (currentPlayerIndex + 1) % playersData.length;
      const nextPlayer = playersData[nextIndex];
      const nextBasePrice = nextPlayer?.basePrice || DEFAULT_BASE_PRICE;

      setCurrentPlayerIndex(nextIndex);
      setCurrentBid(INITIAL_BIDDING_AMOUNT); 
      setHighestBidder(null);
      setSoldStatus(null);
    }
  };

  const formatCurrency = (amount) => {
    return `₹${amount}`;
  };


  const handleBid = (teamIndex) => {
    if (soldStatus || !currentPlayer) return;

    const team = franchiseData[teamIndex];

    if (teamIndex === highestBidder) {
      console.log(`${team.name} is already the highest bidder.`);
      setAuctionLog((prev) => [
        ...prev,
        `${team.name} is already the highest bidder.`,
      ]);
      return;
    }

    const nextBidAmount = highestBidder === null ? currentBid : currentBid + BID_INCREMENT;

    if (team.purse >= nextBidAmount) {
      setCurrentBid(nextBidAmount);
      setHighestBidder(teamIndex);

      setAuctionLog((prev) => [
        ...prev,
        `${team.name} placed a bid of ${formatCurrency(nextBidAmount)} for ${currentPlayer.name}`,
      ]);
    } else {
      setAuctionLog((prev) => [
        ...prev,
        `${team.name} attempted to bid ${formatCurrency(nextBidAmount)} for ${currentPlayer.name}, but has insufficient funds (Purse: ${formatCurrency(team.purse)}).`,
      ]);
    }
  };

  const markAsSold = () => {
    if (highestBidder !== null && !soldStatus && currentPlayer) {
      const winningBidAmount = currentBid; 
      const winnerIndex = highestBidder;
      const updatedFranchises = franchiseData.map((team, index) => {
        if (index === winnerIndex) {
          return { ...team, purse: team.purse - winningBidAmount };
        }
        return team;
      });

      setFranchiseData(updatedFranchises);

      setAuctionLog((prev) => [
        ...prev,
        `SOLD: ${franchiseData[winnerIndex].name} bought ${currentPlayer.name} for ${formatCurrency(winningBidAmount)}`,
      ]);
      setSoldStatus("Sold");
    } else if (!currentPlayer) {
      console.error("Cannot mark as sold: No current player.");
    } else if (highestBidder === null) {
      setAuctionLog((prev) => [
        ...prev,
        `Cannot mark as sold: No bids placed for ${currentPlayer.name}. Mark as Unsold or wait for bids.`,
      ]);
      console.warn("Cannot mark as sold: No highest bidder.");
    }
  };

  const markAsUnsold = () => {
    if (!soldStatus && currentPlayer) {
      setAuctionLog((prev) => [
        ...prev,
        `UNSOLD: ${currentPlayer.name} was Unsold.`,
      ]);
      setSoldStatus("Unsold");
    } else if (!currentPlayer) {
      console.error("Cannot mark as unsold: No current player.");
    }
  };
  if (playersData.length === 0) {
    return (
      <div style={{ padding: "20px", color: "#fff", textAlign: "center", minHeight: "100vh", background: "rgba(0,0,0,0.8)" }}>
        Loading player data or players.json is empty/invalid...
      </div>
    );
  }
  if (!currentPlayer) {
    return (
      <div style={{ padding: "20px", color: "#fff", textAlign: "center", minHeight: "100vh", background: "rgba(0,0,0,0.8)" }}>
        Loading player...
      </div>
    );
  }


  return (
    <div
      style={{
        backgroundImage: "url('/background.jpg')",
        backgroundSize: "cover",
        backgroundAttachment: "fixed",
        minHeight: "100vh",
        padding: "20px",
        color: "#fff",
        fontFamily: "sans-serif",
      }}
    >
      <h1 style={{ textAlign: "center", fontSize: "2.5rem", textShadow: "0 0 8px black", marginBottom: "30px" }}>
        Volleyball Auction Dashboard
      </h1>

      {/* Player Display */}
      <div
        style={{
          background: "rgba(0,0,0,0.75)",
          borderRadius: "12px",
          padding: "25px",
          maxWidth: "550px",
          margin: "0 auto 30px auto",
          textAlign: "center",
          boxShadow: "0 4px 15px rgba(0,0,0,0.5)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "15px" }}>
          <img
            src={`/players/${currentPlayer.name}.jpg`}
            alt={currentPlayer.name}
            style={{ width: "180px", height: "180px", objectFit: "cover", borderRadius: "10px", border: "3px solid #aaa" }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/players/default.jpg";
            }}
          />
        </div>

        <h2 style={{ marginTop: "10px", fontSize: "1.8rem", fontWeight: "bold" }}>
          #{currentPlayerIndex + 1} - {currentPlayer.name}
        </h2>
        <p style={{ fontSize: "1.1rem", color: "#ccc", marginBottom: "5px" }}>Role: {currentPlayer.role}</p>
        <p style={{ fontSize: "1.1rem", color: "#eee", marginBottom: "15px" }}>Base Price: {formatCurrency(currentPlayer.basePrice || DEFAULT_BASE_PRICE)}</p>

        <p style={{ fontSize: "1.4rem", fontWeight: "bold", color: "#fbbf24" }}>
          Current Bid: {formatCurrency(currentBid)}
        </p>
        <p style={{ fontSize: "1.1rem", minHeight: "1.5em" }}>
          Highest Bidder: {highestBidder !== null ? (
            <span style={{ color: "#4ade80", fontWeight: "bold" }}>
              {franchiseData[highestBidder].name}
            </span>
          ) : (
            "No bids yet"
          )}
        </p>
        <p style={{ fontSize: "1.2rem", fontWeight: "bold", marginTop: "5px", color: soldStatus === "Sold" ? "#22c55e" : soldStatus === "Unsold" ? "#ef4444" : "#f59e0b" }}>
          Status: {soldStatus || "Bidding In Progress"}
        </p>
        <div style={{ marginTop: "20px", display: "flex", justifyContent: "center", gap: "10px" }}>
          {/* ---onClick HANDLERS --- */}
          <button
            onClick={markAsSold}
            disabled={highestBidder === null || !!soldStatus} 
            style={{ padding: "10px 15px", background: "#22c55e", border: "none", borderRadius: "6px", cursor: "pointer", color: "white", fontSize: "1rem", opacity: (highestBidder === null || !!soldStatus) ? 0.5 : 1, pointerEvents: (highestBidder === null || !!soldStatus) ? 'none' : 'auto' }}
          >
            Mark as Sold
          </button>
          <button
            onClick={markAsUnsold}
            disabled={!!soldStatus} 
            style={{ padding: "10px 15px", background: "#ef4444", border: "none", borderRadius: "6px", cursor: "pointer", color: "white", fontSize: "1rem", opacity: !!soldStatus ? 0.5 : 1, pointerEvents: !!soldStatus ? 'none' : 'auto' }}
          >
            Mark as Unsold
          </button>
          <button
            onClick={nextPlayer}
            disabled={!soldStatus} 
            style={{ padding: "10px 15px", background: "#f59e0b", border: "none", borderRadius: "6px", cursor: "pointer", color: "white", fontSize: "1rem", opacity: !soldStatus ? 0.5 : 1, pointerEvents: !soldStatus ? 'none' : 'auto' }}
          >
            Next Player
          </button>
        </div>
      </div>

      {/* Franchise Buttons */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "20px",
          marginTop: "30px",
          padding: "0 10px",
        }}
      >
        {franchiseData.map((team, index) => {
          const nextPotentialBidAmount = highestBidder === null ? currentBid : currentBid + BID_INCREMENT;
          const canAffordNextBid = team.purse >= nextPotentialBidAmount;
          const isHighest = highestBidder === index;
          const isDisabled = !!soldStatus || isHighest || !canAffordNextBid;

          return (
            <button
              key={team.name}
              onClick={() => handleBid(index)}
              disabled={isDisabled}
              title={
                isHighest ? `${team.name} - You are the highest bidder` :
                  !canAffordNextBid ? `${team.name} - Insufficient funds for next bid (Req: ${formatCurrency(nextPotentialBidAmount)})` :
                    `${team.name} - Purse: ${formatCurrency(team.purse)}`
              }
              style={{
                display: 'flex',      
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: "rgba(255,255,255,0.15)",
                padding: "15px",
                borderRadius: "10px",
                width: "140px",
                minHeight: "180px", 
                border: isHighest ? "3px solid #4ade80" : "2px solid white",
                cursor: isDisabled ? "not-allowed" : "pointer",
                color: "#fff",
                opacity: isDisabled ? 0.6 : 1,
                transition: "transform 0.2s ease, border-color 0.3s ease, opacity 0.3s ease",
                position: 'relative',
              }}
              onMouseOver={(e) => { if (!isDisabled) e.currentTarget.style.transform = 'scale(1.05)'; }}
              onMouseOut={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
              onFocus={(e) => { if (!isDisabled) e.currentTarget.style.boxShadow = '0 0 8px rgba(255, 255, 255, 0.7)'; }}
              onBlur={(e) => { e.currentTarget.style.boxShadow = 'none'; }}
            >
              {/* Top part - Logo and Name */}
              <div> {/*wrapper div for logo and name */}
                {!canAffordNextBid && !isHighest && !soldStatus && (
                  <span style={{ position: 'absolute', top: '5px', right: '5px', fontSize: '1.5rem', color: '#ef4444', filter: 'drop-shadow(0 0 2px black)' }} title="Insufficient Funds">🚫</span>
                )}
                <img
                  src={team.logo}
                  alt={`${team.name} logo`}
        
                  style={{
                    width: "70px",
                    height: "70px",
                    objectFit: "contain",
                    marginBottom: "10px"
                  }}
                />
                <strong style={{ display: "block", marginBottom: "5px", fontSize: "1rem" }}>{team.name}</strong>
              </div>

              {/* Bottom part - Purse */}
              <p style={{ fontSize: "13px", margin: 0, color: team.purse < nextPotentialBidAmount && !isHighest ? '#ffaaaa' : '#ddd' }}>
                {formatCurrency(team.purse)}
              </p>
            </button>
          );
        })}
      </div>

      {/* Auction Log */}
      <div
        style={{
          marginTop: "40px",
          maxWidth: "700px",
          marginLeft: "auto",
          marginRight: "auto",
          backgroundColor: "rgba(0,0,0,0.75)",
          padding: "20px",
          borderRadius: "10px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.5)",
        }}
      >
        <h3 style={{ marginBottom: "15px", color: "#fbbf24", fontSize: "1.4rem", borderBottom: "1px solid #555", paddingBottom: "10px" }}>Auction Log</h3>
        <div
          ref={(el) => {
            if (el) {
              el.scrollTop = el.scrollHeight;
            }
          }}
          style={{
            height: "250px",
            overflowY: "auto",
            fontSize: "1rem",
            lineHeight: "1.6",
            paddingRight: "10px",
          }}
        >
          {auctionLog.length === 0 ? (
            <p style={{ color: "#aaa" }}>Auction log is empty. Bidding starts at base price.</p>
          ) : (
            auctionLog.map((entry, idx) => (
              // --- Added key and content ---
              <p key={idx} style={{ margin: "0 0 8px 0", borderBottom: "1px dashed #444", paddingBottom: "5px", color: entry.includes('SOLD') ? '#22c55e' : entry.includes('UNSOLD') ? '#ef4444' : entry.includes('insufficient funds') ? '#ffaaaa' : '#fff' }}>
                {entry} {/* Render the log entry */}
              </p>
            ))
          )}
        </div>
      </div>
    </div>
  );
}