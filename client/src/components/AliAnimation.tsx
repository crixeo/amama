import { motion } from "framer-motion";

interface AliAnimationProps {
  ali: {
    imageUrl: string;
    name: string;
  };
}

export function AliAnimation({ ali }: AliAnimationProps) {
  return (
    <>
      {/* Bee flies out first */}
      <motion.div
        className="fixed text-xl z-50"
        style={{ right: '5%', top: '40%' }}
        initial={{ opacity: 0, x: 0, y: 0 }}
        animate={{
          opacity: [0, 1, 1],
          x: [0, 200, 400],
          y: [0, -50, -100],
        }}
        transition={{
          duration: 3,
          delay: 1,
          ease: "easeOut"
        }}
      >
        🐝
      </motion.div>

      {/* Butterfly flies out second */}
      <motion.div
        className="fixed text-2xl z-50"
        style={{ right: '5%', top: '40%' }}
        initial={{ opacity: 0, x: 0, y: 0 }}
        animate={{
          opacity: [0, 1, 1],
          x: [0, 250, 500],
          y: [0, -80, -160],
        }}
        transition={{
          duration: 3,
          delay: 2,
          ease: "easeOut"
        }}
      >
        🦋
      </motion.div>

      {/* Ali breaks out last and follows */}
      <motion.div
        className="fixed w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 overflow-hidden rounded-lg border-2 border-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.6)] z-50"
        style={{ right: '5%', top: '40%' }}
        initial={{ opacity: 0, x: 0, y: 0, rotate: 0 }}
        animate={{
          opacity: [0, 1, 1],
          x: [0, 300, 600],
          y: [0, -100, -200],
          rotate: [0, 10, -10],
        }}
        transition={{
          duration: 3,
          delay: 3,
          ease: "easeOut"
        }}
      >
        <img 
          src={ali.imageUrl} 
          alt={ali.name}
          className="w-full h-full object-cover"
        />
      </motion.div>
    </>
  );
}
