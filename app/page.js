"use client";
import { useState, useEffect } from "react";
import { auth, db } from "./lib/firebase";
import { signInAnonymously } from "firebase/auth";
import { doc, setDoc, getDoc, updateDoc } from "firebase/firestore";

export default function Home() {
  const [user, setUser] = useState(null);
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ completed: [], weak: [] });

  useEffect(() => {
    signInAnonymously(auth)
      .then(async (userCredential) => {
        const uid = userCredential.user.uid;
        setUser({ uid });
        
        const userRef = doc(db, "users", uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          setProgress(userSnap.data());
        } else {
          const defaultProgress = { completed: [], weak: [] };
          await setDoc(userRef, defaultProgress);
          setProgress(defaultProgress);
        }
      })
      .catch((error) => {
        console.error("Auth error:", error);
      });
  }, []);

  async function askTutor() {
    if (!question.trim()) return;
    
    setLoading(true);
    setReply("");
    
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          userProgress: progress.completed,
          weakAreas: progress.weak,
        }),
      });
      
      const data = await res.json();
      setReply(data.reply);
      
      if (data.reply.toLowerCase().includes("practice")) {
        const newWeak = [...new Set([...progress.weak, question])];
        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, { weak: newWeak });
        setProgress({ ...progress, weak: newWeak });
      }
      
    } catch (error) {
      setReply("Error connecting to tutor.");
    }
    
    setLoading(false);
  }

  if (!user) {
    return (
      <div style={{ textAlign: "center", marginTop: 50, backgroundColor: "#121212", color: "white", minHeight: "100vh" }}>
        <h2>Loading your personalized tutor...</h2>
      </div>
    );
  }

  return (
    <div style={{ 
      maxWidth: 800, 
      margin: "0 auto", 
      padding: 20, 
      backgroundColor: "#121212", 
      color: "white", 
      minHeight: "100vh" 
    }}>
      <h1 style={{ color: "#4CAF50" }}>🤖 Internee.pk AI Tutor</h1>
      
      <div style={{ 
        background: "#1e1e1e", 
        padding: 15, 
        borderRadius: 10, 
        marginBottom: 20,
        border: "1px solid #333"
      }}>
        <h3 style={{ color: "#4CAF50" }}>📊 Your Progress</h3>
        <p><strong style={{ color: "#4CAF50" }}>✅ Completed:</strong> {progress.completed?.join(", ") || "None"}</p>
        <p><strong style={{ color: "#ff9800" }}>⚠️ Weak areas:</strong> {progress.weak?.join(", ") || "None"}</p>
      </div>
      
      <div style={{ marginBottom: 20 }}>
        <textarea
          rows="4"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask me anything... Example: 'Explain JavaScript'"
          style={{
            width: "100%",
            padding: 10,
            fontSize: 16,
            borderRadius: 8,
            border: "1px solid #333",
            backgroundColor: "#1e1e1e",
            color: "white",
            fontFamily: "Arial, sans-serif"
          }}
        />
        <button
          onClick={askTutor}
          disabled={loading}
          style={{
            marginTop: 10,
            padding: "10px 20px",
            fontSize: 16,
            backgroundColor: loading ? "#555" : "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: 8,
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: "bold"
          }}
        >
          {loading ? "Thinking..." : "Ask Tutor"}
        </button>
      </div>
      
      {reply && (
        <div style={{ 
          background: "#1e1e1e", 
          padding: 20, 
          borderRadius: 10, 
          marginTop: 20,
          border: "1px solid #4CAF50"
        }}>
          <h3 style={{ color: "#4CAF50", marginBottom: 10 }}>💡 Tutor says:</h3>
          <div style={{ 
            fontSize: 16, 
            lineHeight: 1.8, 
            color: "#e0e0e0",
            backgroundColor: "#2a2a2a",
            padding: 15,
            borderRadius: 8,
            border: "1px solid #333"
          }}>
            {reply.split('\n').map((line, i) => (
              <p key={i} style={{ margin: "8px 0" }}>{line}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}