import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogPortal, DialogOverlay } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const Typewriter = ({ text, speed = 50 }: { text: string; speed?: number }) => {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let i = 0;
    const intervalId = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(i));
      i++;
      if (i > text.length) {
        clearInterval(intervalId);
      }
    }, speed);

    return () => clearInterval(intervalId);
  }, [text, speed]);

  return <p>{displayedText}</p>;
};

export default function Home() {
  // The userAuth hooks provides authentication state
  // To implement login/logout functionality, simply call logout() or redirect to getLoginUrl()
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  const [showDemoForm, setShowDemoForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', company: '', category: '', message: '' });
  const [formSubmitted, setFormSubmitted] = useState(false);

  const submitDemoRequest = trpc.demo.submitRequest.useMutation({
    onSuccess: () => {
      setFormSubmitted(true);
      setTimeout(() => {
        setShowDemoForm(false);
        setFormSubmitted(false);
        setFormData({ name: '', email: '', company: '', category: '', message: '' });
      }, 3000);
    },
  });


  const { data: config, isLoading } = trpc.airtable.getConfig.useQuery();

  // No rotation - NPCs controlled by Airtable showOnHomepage field

  useEffect(() => {
    if (config) {
      console.log('Config data:', config);
      console.log('Config keys:', Object.keys(config));
      console.log('NPCs:', config.npc);
    }
  }, [config]);

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    submitDemoRequest.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-gray-400 font-sans">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400 mx-auto mb-4"></div>
          <p>LOADING...</p>
        </div>
      </div>
    );
  }



  // Landing page (before scenario selected)
  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center text-center font-sans p-4 sm:p-8 relative overflow-hidden">
       {/* Futuristic animated wave background */}
       <div className="absolute inset-0 overflow-hidden">
         {/* Wave 1 - Cyan */}
         <motion.div
           className="absolute inset-0 opacity-10"
           style={{
             background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(6, 182, 212, 0.4), transparent)'
           }}
           animate={{
             scale: [1, 1.2, 1],
             opacity: [0.08, 0.12, 0.08],
           }}
           transition={{
             duration: 8,
             repeat: Infinity,
             ease: 'easeInOut'
           }}
         />
         
         {/* Wave 2 - Blue */}
         <motion.div
           className="absolute inset-0 opacity-8"
           style={{
             background: 'radial-gradient(ellipse 70% 40% at 30% 50%, rgba(59, 130, 246, 0.3), transparent)'
           }}
           animate={{
             scale: [1.2, 1, 1.2],
             x: [0, 50, 0],
             opacity: [0.06, 0.10, 0.06],
           }}
           transition={{
             duration: 10,
             repeat: Infinity,
             ease: 'easeInOut'
           }}
         />
         
         {/* Wave 3 - Purple Aurora */}
         <motion.div
           className="absolute inset-0 opacity-8"
           style={{
             background: 'radial-gradient(ellipse 60% 30% at 70% 70%, rgba(139, 92, 246, 0.3), transparent)'
           }}
           animate={{
             scale: [1, 1.3, 1],
             x: [0, -30, 0],
             y: [0, 20, 0],
             opacity: [0.06, 0.10, 0.06],
           }}
           transition={{
             duration: 12,
             repeat: Infinity,
             ease: 'easeInOut'
           }}
         />
         
         {/* Flowing light streaks */}
         <motion.div
           className="absolute inset-0 opacity-5"
           style={{
             background: 'linear-gradient(135deg, transparent 20%, rgba(6, 182, 212, 0.4) 50%, transparent 80%)'
           }}
           animate={{
             backgroundPosition: ['0% 0%', '200% 200%'],
           }}
           transition={{
             duration: 15,
             repeat: Infinity,
             ease: 'linear'
           }}
         />
       </div>
       
       {/* Floating particles */}
       {[...Array(30)].map((_, i) => (
         <motion.div
           key={i}
           className="absolute w-1 h-1 bg-cyan-400/40 rounded-full"
           style={{
             left: `${Math.random() * 100}%`,
             top: `${Math.random() * 100}%`,
           }}
           initial={{
             opacity: Math.random() * 0.5,
             scale: Math.random() * 1.5,
           }}
           animate={{
             y: [null, Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000)],
             x: [null, Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000)],
             opacity: [null, Math.random() * 0.4 + 0.4]
           }}
           transition={{
             duration: Math.random() * 8 + 8,
             repeat: Infinity,
             ease: "linear"
           }}
         />
       ))}
       

       
       {/* Top Navigation Bar */}
       <motion.nav
         className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 sm:px-8 py-4 sm:py-6 border-b border-gray-800/30 backdrop-blur-sm"
         initial={{ opacity: 0, y: -20 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.8, delay: 0.2 }}
       >
         {/* Logo */}
         <motion.div
           className="flex items-center gap-2 sm:gap-3"
           animate={{ y: [0, -3, 0] }}
           transition={{ 
             duration: 3,
             repeat: Infinity,
             ease: "easeInOut"
           }}
         >
           <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500"></div>
           <div className="text-white font-semibold tracking-wider text-lg sm:text-xl">
             CRIX 22
           </div>
         </motion.div>

         {/* Menu Items */}
         <div className="hidden md:flex items-center gap-6 text-sm text-gray-400">
           <a href="#" className="hover:text-white transition-colors">About</a>
           <a href="#" className="hover:text-white transition-colors">Products</a>
           <a href="#" className="hover:text-white transition-colors">Global Mission</a>
           <a href="#" className="hover:text-white transition-colors">FAQ</a>
           <a href="#" className="hover:text-white transition-colors">Contact</a>
           <a href="#" className="hover:text-white transition-colors">Blog</a>
           <a href="#" className="text-cyan-400 hover:text-cyan-300 transition-colors">Login</a>
         </div>
       </motion.nav>

      {/* Hero Section */}
      <motion.div
        className="relative z-10 flex flex-col items-center justify-center mt-16 sm:mt-20 mb-6 sm:mb-10 px-4"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      >
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tight mb-4 sm:mb-6 leading-tight">
          Business Simulations<br />That Unleash <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent" style={{ textShadow: '0 0 40px rgba(6, 182, 212, 0.5)' }}>Creativity</span>
        </h1>
        <p className="text-gray-400 text-base sm:text-lg md:text-xl mb-8 sm:mb-10 max-w-4xl mx-auto px-4">An Entirely New Experience in Leadership Development</p>
        <button
          onClick={() => setShowDemoForm(true)}
          className="px-8 sm:px-12 py-3 sm:py-4 bg-transparent border-2 border-white text-white font-semibold text-base sm:text-lg tracking-widest hover:bg-white/10 hover:scale-105 transition-all duration-300 rounded-md relative"
          style={{
            boxShadow: '0 0 20px rgba(255, 255, 255, 0.3), 0 0 40px rgba(6, 182, 212, 0.2)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 0 30px rgba(255, 255, 255, 0.5), 0 0 60px rgba(6, 182, 212, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 0 20px rgba(255, 255, 255, 0.3), 0 0 40px rgba(6, 182, 212, 0.2)';
          }}
        >
          BOOK A DEMO
        </button>
      </motion.div>

{/* Floating NPCs with "The Box" */}
<motion.div
  className="relative z-10 w-full h-[40vh] sm:h-[50vh] mb-12 sm:mb-20 mt-4 sm:mt-6"
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.8, delay: 1.8 }}
>
  {/* The Box Outline */}
  <motion.div
    className="absolute inset-0 border border-gray-700/30 rounded-lg"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 1, delay: 2 }}
  />
  
  {/* Box Explosion Effect */}
  <AnimatePresence>
    {/* Explosion particles when Ali breaks out */}
    <motion.div
      className="absolute right-0 top-1/2 -translate-y-1/2"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 0] }}
      transition={{ duration: 0.5, delay: 5 }}
    >
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-cyan-400 rounded-full"
          initial={{ x: 0, y: 0, scale: 1 }}
          animate={{
            x: Math.cos((i / 12) * Math.PI * 2) * 100,
            y: Math.sin((i / 12) * Math.PI * 2) * 100,
            scale: 0,
            opacity: 0
          }}
          transition={{ duration: 0.8, delay: 5 }}
        />
      ))}
    </motion.div>
  </AnimatePresence>

  {(() => {
    if (!config?.npc) return null;
    
    // Filter NPCs by showOnHomepage checkbox from Airtable
    const visibleNpcs = config.npc.filter(n => n.show_on_homepage);
    
    return visibleNpcs.map((npc, index) => {
    const isAli = npc.name?.toLowerCase().includes('ali');
    const isSinatra = npc.name?.toLowerCase().includes('sinatra');
    const isJobs = npc.name?.toLowerCase().includes('jobs') || npc.name?.toLowerCase().includes('steve');
    const randomX = Math.random() * 90;
    const randomY = Math.random() * 80;
    
    // MUHAMMAD ALI - Breaks out of the box!
    if (isAli) {
      return (
        <React.Fragment key={`ali-breakout-${index}`}>
          {/* Ali's breakout sequence */}
          <motion.div
            className="absolute w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 overflow-hidden rounded-lg border-2 border-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.6)]"
            initial={{
              right: '5%',
              top: '40%',
              opacity: 0,
              scale: 0
            }}
            animate={{
              opacity: [0, 0.3, 0.6, 1, 1, 1, 1, 0],
              scale: [0, 0.5, 0.8, 1, 1.1, 1, 1, 0],
              // Bang on the wall (shake before breaking out)
              x: [0, 0, 0, 0, -10, 10, -10, 0],
              rotate: [0, 0, 0, 0, -5, 5, -5, 0]
            }}
            transition={{
              opacity: { duration: 7, times: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1], delay: 1 },
              scale: { duration: 7, times: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1], delay: 1 },
              x: { duration: 7, delay: 1, times: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1] },
              rotate: { duration: 7, delay: 1, times: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1] }
            }}
          >
            <img 
              src={npc.photo_url} 
              alt={npc.name}
              className="w-full h-full object-cover"
            />
          </motion.div>
          
          {/* Ali escapes - now floating freely */}
          <motion.div
            className="fixed w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 overflow-hidden rounded-lg border-2 border-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.6)] z-50"
            initial={{
              right: '5%',
              top: '40%',
              opacity: 0,
              scale: 0
            }}
            animate={{
              opacity: [0, 0, 0, 0, 0, 1, 1],
              scale: [0, 0, 0, 0, 0, 1, 1],
              x: [
                0, 0, 0, 0, 0,
                (Math.random() - 0.5) * 300,
                (Math.random() - 0.5) * 400,
                (Math.random() - 0.5) * 350,
                0
              ],
              y: [
                0, 0, 0, 0, 0,
                -200,
                -300,
                -250,
                -200
              ],
              rotate: [0, 0, 0, 0, 0, 15, -10, 20, 0],
            }}
            transition={{
              opacity: { duration: 6, times: [0, 0.7, 0.75, 0.8, 0.83, 0.85, 1], delay: 0 },
              scale: { duration: 6, times: [0, 0.7, 0.75, 0.8, 0.83, 0.85, 1], delay: 0 },
              x: { duration: 25, times: [0, 0, 0, 0, 0, 0.2, 0.4, 0.7, 1], repeat: Infinity, ease: "easeInOut" },
              y: { duration: 20, times: [0, 0, 0, 0, 0, 0.2, 0.4, 0.7, 1], repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: 18, times: [0, 0, 0, 0, 0, 0.2, 0.4, 0.7, 1], repeat: Infinity, ease: "easeInOut" }
            }}
          >
            <img 
              src={npc.photo_url} 
              alt={npc.name}
              className="w-full h-full object-cover"
            />
          </motion.div>
          
          {/* Dust trail behind Ali */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={`dust-${i}`}
              className="fixed w-3 h-3 bg-cyan-400/40 rounded-full blur-sm z-40"
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0, 0, 0, 0, 0, 0.6, 0.4, 0.2, 0],
                scale: [0, 0, 0, 0, 0, 1, 1.5, 2, 0],
                x: [
                  0, 0, 0, 0, 0,
                  (Math.random() - 0.5) * 600 - i * 20,
                  (Math.random() - 0.5) * 800 - i * 25,
                  (Math.random() - 0.5) * 700 - i * 30,
                  -i * 35
                ],
                y: [
                  0, 0, 0, 0, 0,
                  (Math.random() - 0.5) * 400 - i * 15,
                  (Math.random() - 0.5) * 500 - i * 20,
                  (Math.random() - 0.5) * 450 - i * 25,
                  -i * 30
                ]
              }}
              transition={{
                duration: 25,
                times: [0, 0, 0, 0, 0, 0.2, 0.4, 0.7, 1],
                repeat: Infinity,
                ease: "easeOut",
                delay: i * 0.1
              }}
              style={{ right: '5%', top: '40%' }}
            />
          ))}
          
          {/* Butterfly following Ali */}
          <motion.div
            className="fixed text-2xl z-50"
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 0, 0, 0, 0, 1, 1],
              x: [
                0, 0, 0, 0, 0,
                (Math.random() - 0.5) * 600 + 50,
                (Math.random() - 0.5) * 800 + 60,
                (Math.random() - 0.5) * 700 + 55,
                50
              ],
              y: [
                0, 0, 0, 0, 0,
                (Math.random() - 0.5) * 400 - 40,
                (Math.random() - 0.5) * 500 - 50,
                (Math.random() - 0.5) * 450 - 45,
                -40
              ],
              rotate: [0, 0, 0, 0, 0, 10, -10, 15, 0],
            }}
            transition={{
              opacity: { duration: 6, times: [0, 0.7, 0.75, 0.8, 0.83, 0.85, 1] },
              x: { duration: 25, times: [0, 0, 0, 0, 0, 0.2, 0.4, 0.7, 1], repeat: Infinity, ease: "easeInOut" },
              y: { duration: 20, times: [0, 0, 0, 0, 0, 0.2, 0.4, 0.7, 1], repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: 3, repeat: Infinity, ease: "easeInOut" }
            }}
            style={{ right: '5%', top: '40%' }}
          >
            🦋
          </motion.div>
          
          {/* Bee following Ali */}
          <motion.div
            className="fixed text-xl z-50"
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 0, 0, 0, 0, 1, 1],
              x: [
                0, 0, 0, 0, 0,
                (Math.random() - 0.5) * 600 - 50,
                (Math.random() - 0.5) * 800 - 60,
                (Math.random() - 0.5) * 700 - 55,
                -50
              ],
              y: [
                0, 0, 0, 0, 0,
                (Math.random() - 0.5) * 400 + 40,
                (Math.random() - 0.5) * 500 + 50,
                (Math.random() - 0.5) * 450 + 45,
                40
              ],
              rotate: [0, 0, 0, 0, 0, -15, 15, -10, 0],
            }}
            transition={{
              opacity: { duration: 6, times: [0, 0.7, 0.75, 0.8, 0.83, 0.85, 1] },
              x: { duration: 25, times: [0, 0, 0, 0, 0, 0.2, 0.4, 0.7, 1], repeat: Infinity, ease: "easeInOut" },
              y: { duration: 20, times: [0, 0, 0, 0, 0, 0.2, 0.4, 0.7, 1], repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: 2.5, repeat: Infinity, ease: "easeInOut" }
            }}
            style={{ right: '5%', top: '40%' }}
          >
            🐝
          </motion.div>
        </React.Fragment>
      );
    }
    
    // FRANK SINATRA - Stays in box with musical particles
    if (isSinatra) {
      return (
        <React.Fragment key={`sinatra-music-${index}`}>
          <motion.div
            className="absolute w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 overflow-hidden rounded-lg border border-cyan-400/50 shadow-2xl"
            initial={{
              left: `${randomX}%`,
              top: `${randomY}%`,
              opacity: 0,
              scale: 0
            }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [0, 1, 1, 0.8],
              x: [(Math.random() - 0.5) * 200, (Math.random() - 0.5) * 200, (Math.random() - 0.5) * 200],
              y: [(Math.random() - 0.5) * 150, (Math.random() - 0.5) * 150, (Math.random() - 0.5) * 150],
              rotate: [Math.random() * 30 - 15, Math.random() * 30 - 15, Math.random() * 30 - 15],
            }}
            transition={{
              opacity: { duration: 8, times: [0, 0.1, 0.9, 1], repeat: Infinity, delay: index * 0.5 },
              scale: { duration: 8, times: [0, 0.1, 0.9, 1], repeat: Infinity, delay: index * 0.5 },
              x: { duration: 6 + Math.random() * 4, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
              y: { duration: 5 + Math.random() * 3, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
              rotate: { duration: 4 + Math.random() * 2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }
            }}
          >
            <img 
              src={npc.photo_url} 
              alt={npc.name}
              className="w-full h-full object-cover"
            />
          </motion.div>
          
          {/* Musical notes from Sinatra's mouth */}
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={`music-${i}`}
              className="absolute text-cyan-400 text-lg font-bold"
              style={{
                left: `calc(${randomX}% + 2rem)`,
                top: `calc(${randomY}% + 1rem)`
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0, 0, 0, 1, 0.8, 0],
                scale: [0, 0, 0, 1, 1.2, 0],
                x: [0, 0, 0, 20 + i * 15, 30 + i * 20, 40 + i * 25],
                y: [0, 0, 0, -10 - i * 10, -20 - i * 15, -30 - i * 20],
                rotate: [0, 0, 0, 10, -10, 0]
              }}
              transition={{
                duration: 3,
                times: [0, 0.1, 0.2, 0.4, 0.7, 1],
                repeat: Infinity,
                delay: i * 0.3 + 2
              }}
            >
              {['♪', '♫', '♬', '♩', '♭'][i]}
            </motion.div>
          ))}
        </React.Fragment>
      );
    }
    
    // STEVE JOBS - Stays in box with apple
    if (isJobs) {
      return (
        <React.Fragment key={`jobs-apple-${index}`}>
          <motion.div
            className="absolute w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 overflow-hidden rounded-lg border border-cyan-400/50 shadow-2xl"
            initial={{
              left: `${randomX}%`,
              top: `${randomY}%`,
              opacity: 0,
              scale: 0
            }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [0, 1, 1, 0.8],
              x: [(Math.random() - 0.5) * 200, (Math.random() - 0.5) * 200, (Math.random() - 0.5) * 200],
              y: [(Math.random() - 0.5) * 150, (Math.random() - 0.5) * 150, (Math.random() - 0.5) * 150],
              rotate: [Math.random() * 30 - 15, Math.random() * 30 - 15, Math.random() * 30 - 15],
            }}
            transition={{
              opacity: { duration: 8, times: [0, 0.1, 0.9, 1], repeat: Infinity, delay: index * 0.5 },
              scale: { duration: 8, times: [0, 0.1, 0.9, 1], repeat: Infinity, delay: index * 0.5 },
              x: { duration: 6 + Math.random() * 4, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
              y: { duration: 5 + Math.random() * 3, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
              rotate: { duration: 4 + Math.random() * 2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }
            }}
          >
            <img 
              src={npc.photo_url} 
              alt={npc.name}
              className="w-full h-full object-cover"
            />
          </motion.div>
          
          {/* Apple orbiting Jobs */}
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={`apple-${i}`}
              className="absolute text-base sm:text-xl md:text-2xl"
              style={{
                left: `calc(${randomX}% + 2rem)`,
                top: `calc(${randomY}% + 1rem)`
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0, 0, 0, 1, 0.8, 0],
                scale: [0, 0, 0, 1, 1.2, 0],
                x: [0, 0, 0, 20 + i * 15, 30 + i * 20, 40 + i * 25],
                y: [0, 0, 0, -10 - i * 10, -20 - i * 15, -30 - i * 20],
                rotate: [0, 0, 0, 360, 720, 1080]
              }}
              transition={{
                duration: 3,
                times: [0, 0.1, 0.2, 0.4, 0.7, 1],
                repeat: Infinity,
                delay: i * 0.4 + 2
              }}
            >
              🍎
            </motion.div>
          ))}
        </React.Fragment>
      );
    }
    
    // Normal NPCs stay in the box
    return (
      <motion.div
        key={`${npc.id}-${index}`}
        className="absolute w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 overflow-hidden rounded-lg border border-cyan-400/50 shadow-2xl"
        initial={{
          left: `${randomX}%`,
          top: `${randomY}%`,
          opacity: 0,
          scale: 0
        }}
        animate={{
          opacity: [0, 1, 1, 0],
          scale: [0, 1, 1, 0.8],
          x: [(Math.random() - 0.5) * 200, (Math.random() - 0.5) * 200, (Math.random() - 0.5) * 200],
          y: [(Math.random() - 0.5) * 150, (Math.random() - 0.5) * 150, (Math.random() - 0.5) * 150],
          rotate: [Math.random() * 30 - 15, Math.random() * 30 - 15, Math.random() * 30 - 15],
        }}
        transition={{
          opacity: { duration: 8, times: [0, 0.1, 0.9, 1], repeat: Infinity, delay: index * 0.5 },
          scale: { duration: 8, times: [0, 0.1, 0.9, 1], repeat: Infinity, delay: index * 0.5 },
          x: { duration: 6 + Math.random() * 4, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
          y: { duration: 5 + Math.random() * 3, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
          rotate: { duration: 4 + Math.random() * 2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }
        }}
      >
        <img 
          src={npc.photo_url} 
          alt={npc.name}
          className="w-full h-full object-cover"
        />
      </motion.div>
    );
    });
  })()}
</motion.div>
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-7xl mx-auto mb-12 sm:mb-20 px-4">
        {[
          {
            title: "Higher Education",
            description: "Engage students like never before. Proven pedagogy meets immersive experience—develop critical thinking and creative problem-solving through real historical scenarios."
          },
          {
            title: "Corporate Learning",
            description: "Develop leaders who think outside the box. Move beyond experiential learning—unleash employees creativity and unlock their hidden value."
          },
          {
            title: "Brand History",
            description: "Create true brand affinity. Let visitors step into the defining moments that shaped your legacy—where high-level strategy meets immersive storytelling."
          },
          {
            title: "Historians & Curators",
            description: "Stop fighting for attention. Immersive historical scenarios where students make the decisions—engagement you've never seen, learning they'll never forget."
          },
          {
            title: "Intelligence Lab",
            description: "Geopolitical simulations demanding non-linear thinking, rapid threat assessment, and decisive action when intelligence is incomplete and allies can't be trusted. *Restrictions apply*"
          },
          {
            title: "Edutainment",
            description: "If your idea of fun is exploring the ruins of a lost civilization, managing resources in a frontier settlement, navigating the intrigue of Renaissance court politics, or commanding trade routes across ancient empires, these simulations are for you."
          }
        ].map((category, index) => (
          <motion.div
            key={index}
            className="relative overflow-hidden group"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 * index }}
          >
            {/* Thick left accent bar */}
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-cyan-400 via-blue-500 to-cyan-400 group-hover:w-1.5 transition-all duration-300"></div>
            
            {/* Animated background glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            {/* Card content */}
            <div className="relative bg-gray-900/40 backdrop-blur-sm border border-gray-800/50 rounded-lg p-6 sm:p-8 h-full transition-all duration-300 group-hover:border-cyan-400/30 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]">
              <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-white group-hover:text-cyan-400 transition-colors duration-300">{category.title}</h3>
              <p className="text-gray-400 text-sm sm:text-base leading-relaxed">{category.description}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Footer */}
      <footer className="relative z-10 w-full border-t border-gray-800/30 mt-auto py-8 px-4">
        <div className="max-w-7xl mx-auto text-center text-gray-500 text-sm">
          <p className="mb-2">* Use of Intelligence Lab is restricted to those with an active SAM.gov account, an active DD2345, a DSS-approved mitigation plan OR signed Export Compliance Acknowledgment Form for those operating under FOCI. Additionally, membership is open to entities operating under bilateral security agreements with the United States as well as those actively engaged in classified or export-controlled projects aligned with strategic defense and information warfare initiatives.</p>
          <p className="mt-6">© 2024 CRIX 22. All rights reserved.</p>
        </div>
      </footer>

      {/* Demo Form Dialog */}
      <Dialog open={showDemoForm} onOpenChange={setShowDemoForm}>
        <DialogPortal>
          <DialogOverlay className="fixed inset-0 bg-black/80 z-50" />
          <DialogContent className="!fixed top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] z-50 bg-black border-2 border-cyan-400/30 text-white w-[calc(100%-2rem)] max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Animated background effects */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
              <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
            </div>
            <DialogHeader className="relative z-10">
              <DialogTitle className="text-2xl sm:text-3xl font-semibold text-center">
                <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent animate-gradient">
                  Unlock the Future of Leadership
                </span>
              </DialogTitle>
              <p className="text-center text-gray-400 mt-2 text-xs sm:text-sm">Join the simulation revolution</p>
            </DialogHeader>
            {formSubmitted ? (
              <div className="py-12 text-center relative z-10">
                <div className="text-6xl sm:text-8xl mb-6 animate-bounce">🚀</div>
                <h3 className="text-2xl sm:text-3xl font-bold mb-3 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">Mission Initiated!</h3>
                <p className="text-gray-300 text-base sm:text-lg">Your demo request has been transmitted.</p>
                <p className="text-cyan-400 mt-2">We'll be in touch within 24 hours.</p>
                <div className="mt-6 flex justify-center gap-2">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping" />
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping" style={{ animationDelay: '0.2s' }} />
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitForm} className="space-y-6 relative z-10 p-6">
                <div className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">Name *</label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 bg-black/80 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all"
                      placeholder="Your full name"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">Email *</label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 bg-black/80 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all"
                      placeholder="your@email.com"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="company" className="block text-sm font-medium text-gray-300 mb-2">Company/Organization</label>
                    <input
                      id="company"
                      type="text"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="w-full px-4 py-3 bg-black/80 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all"
                      placeholder="Your organization"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-300 mb-2">Interest Area *</label>
                    <Select
                      required
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger className="w-full px-4 py-3 bg-black/80 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-900 border-gray-700 text-white">
                        <SelectItem value="Higher Education" className="text-white focus:bg-gray-700 focus:text-cyan-400 data-[highlighted]:bg-gray-700 data-[highlighted]:text-cyan-400 cursor-pointer">Higher Education</SelectItem>
                        <SelectItem value="Corporate Learning" className="text-white focus:bg-gray-700 focus:text-cyan-400 data-[highlighted]:bg-gray-700 data-[highlighted]:text-cyan-400 cursor-pointer">Corporate Learning</SelectItem>
                        <SelectItem value="Brand History" className="text-white focus:bg-gray-700 focus:text-cyan-400 data-[highlighted]:bg-gray-700 data-[highlighted]:text-cyan-400 cursor-pointer">Brand History</SelectItem>
                        <SelectItem value="Historians & Curators" className="text-white focus:bg-gray-700 focus:text-cyan-400 data-[highlighted]:bg-gray-700 data-[highlighted]:text-cyan-400 cursor-pointer">Historians & Curators</SelectItem>
                        <SelectItem value="Intelligence Lab" className="text-white focus:bg-gray-700 focus:text-cyan-400 data-[highlighted]:bg-gray-700 data-[highlighted]:text-cyan-400 cursor-pointer">Intelligence Lab</SelectItem>
                        <SelectItem value="Edutainment" className="text-white focus:bg-gray-700 focus:text-cyan-400 data-[highlighted]:bg-gray-700 data-[highlighted]:text-cyan-400 cursor-pointer">Edutainment</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-300 mb-2">Message</label>
                    <textarea
                      id="message"
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 bg-black/80 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all resize-none"
                      placeholder="Tell us about your needs..."
                    />
                  </div>
                </div>
                
                <button
                  type="submit"
                  disabled={submitDemoRequest.isPending}
                  className="w-full px-6 py-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 text-white font-semibold rounded-md hover:from-cyan-500 hover:via-blue-500 hover:to-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-black transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                >
                  {submitDemoRequest.isPending ? 'Sending...' : 'Request Demo'}
                </button>
              </form>
            )}
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </div>
  );
}
